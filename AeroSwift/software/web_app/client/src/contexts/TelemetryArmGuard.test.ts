import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// A minimal hook runtime, so TelemetryProvider can be called as a plain
// function and its 1 s simulation interval driven with fake timers. Hooks
// are matched by call order, as React does; effects run once, on "mount".
const hooks = vi.hoisted(() => ({
  slots: [] as unknown[],
  index: 0,
  mounted: false,
  effects: [] as Array<() => unknown>,
}));

vi.mock("react", () => {
  const useState = (init: unknown) => {
    const i = hooks.index++;
    if (!(i in hooks.slots)) {
      hooks.slots[i] =
        typeof init === "function" ? (init as () => unknown)() : init;
    }
    const set = (next: unknown) => {
      hooks.slots[i] =
        typeof next === "function"
          ? (next as (v: unknown) => unknown)(hooks.slots[i])
          : next;
    };
    return [hooks.slots[i], set];
  };
  const useEffect = (fn: () => unknown) => {
    if (!hooks.mounted) hooks.effects.push(fn);
  };
  const api = {
    useState,
    useEffect,
    useRef: (current: unknown) => ({ current }),
    useContext: () => undefined,
    createContext: () => ({ Provider: "TelemetryContext.Provider" }),
  };
  return { ...api, default: api };
});

import { TelemetryProvider, type VehicleState } from "./TelemetryContext";

type Telemetry = {
  vehicles: Record<string, VehicleState>;
  logMessages: string[];
  setSelectedModel: (model: string) => void;
  sendControlCommand: (
    command: string,
    params?: Record<string, unknown>,
  ) => void;
};

function render(): Telemetry {
  hooks.index = 0;
  const element = TelemetryProvider({ children: null }) as unknown as {
    props: { value: Telemetry };
  };
  if (!hooks.mounted) {
    hooks.mounted = true;
    hooks.effects.forEach((fn) => fn());
  }
  return element.props.value;
}

const send = (command: string) => render().sendControlCommand(command);
const ticks = (seconds: number) => vi.advanceTimersByTime(seconds * 1000);

beforeEach(() => {
  vi.useFakeTimers();
  hooks.slots = [];
  hooks.mounted = false;
  hooks.effects = [];
});
afterEach(() => {
  vi.useRealTimers();
});

describe("ARM guard", () => {
  it("does not put a cruising AS-10 back into PREFLIGHT", () => {
    render().setSelectedModel("AS-10");
    send("ARM");
    const t = render();
    expect(t.vehicles["AS-10"].phase).toBe("CRUISE");
    expect(t.logMessages[0]).toContain("Cannot arm");
  });

  it("still arms a vehicle that is shut down", () => {
    send("UNLOCK");
    send("ARM");
    const as1 = render().vehicles["AS-1/2"];
    expect(as1.phase).toBe("PREFLIGHT");
    expect(as1.is_armed).toBe(true);
  });
});

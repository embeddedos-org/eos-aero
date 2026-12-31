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

describe("battery SoC", () => {
  it("never goes below 0 %", () => {
    render();
    ticks(21000); // 62.1 % at 0.003 % per second is 20,700 s
    expect(render().vehicles["AS-10"].battery_soc).toBe(0);
  });

  it("still discharges in cruise", () => {
    const before = render().vehicles["AS-10"].battery_soc;
    ticks(10);
    expect(render().vehicles["AS-10"].battery_soc).toBeCloseTo(before - 0.03);
  });
});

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

import { headingTo } from "./TelemetryContext";

describe("heading", () => {
  it("scales longitude by the cosine of the latitude", () => {
    expect(headingTo(1, 1, 60)).toBeCloseTo(26.565, 2); // atan(0.5)
    expect(headingTo(1, 0, 37.7)).toBeCloseTo(0);
    expect(headingTo(0, 1, 37.7)).toBeCloseTo(90);
    expect(headingTo(0, -1, 37.7)).toBeCloseTo(270);
  });

  it("is used for a cruising vehicle", () => {
    render();
    ticks(1);
    // 37.7000,-122.4000 to SFO: 0.0787 deg south, 0.0210 deg east
    expect(render().vehicles["AS-10"].heading).toBeCloseTo(168.1, 0);
  });
});

import { afterEach, beforeEach, expect, it, vi } from "vitest";

// Runs AeroMap as a plain function against a fake canvas. Effects re-run only
// when their dependencies change, as React does.
const r = vi.hoisted(() => ({
  refs: [] as Array<{ current: unknown }>,
  index: 0,
  deps: undefined as unknown[] | undefined,
  cleanup: undefined as (() => void) | undefined,
  canvas: null as unknown,
  vehicle: {} as Record<string, unknown>,
}));

vi.mock("react", () => {
  const api = {
    useRef: (init: unknown) => {
      const i = r.index++;
      r.refs[i] ??= { current: init === null ? r.canvas : init };
      return r.refs[i];
    },
    useEffect: (fn: () => () => void, deps: unknown[]) => {
      if (r.deps && deps.every((d, i) => d === r.deps![i])) return;
      r.cleanup?.();
      r.deps = deps;
      r.cleanup = fn();
    },
  };
  return { ...api, default: api };
});
vi.mock("@/contexts/TelemetryContext", () => ({
  useTelemetry: () => ({ activeVehicle: r.vehicle }),
}));

import { AeroMap } from "./AeroMap";

const texts: string[] = [];
const setTransform = vi.fn();
let resizes = 0;
let canvasWidth = 0;
let frame: (() => void) | undefined;

const vehicle = (altitude: number) => ({
  model: "AS-10", phase: "CRUISE", lat: 37.7, lng: -122.4, target_lat: 37.62,
  target_lng: -122.38, heading: 90, altitude, airspeed: 200,
});

function render(altitude: number) {
  r.index = 0;
  r.vehicle = vehicle(altitude);
  (AeroMap as unknown as (props: object) => unknown)({});
}

beforeEach(() => {
  const ctx = new Proxy({} as Record<string, unknown>, {
    get: (target, key: string) => {
      if (key === "fillText") return (text: string) => texts.push(text);
      if (key === "setTransform") return setTransform;
      return target[key] ?? (() => {});
    },
  });
  texts.length = 0;
  setTransform.mockClear();
  resizes = 0;
  r.refs = [];
  r.deps = undefined;
  r.cleanup = undefined;
  r.canvas = {
    getContext: () => ctx,
    parentElement: { clientWidth: 600, clientHeight: 400 },
    get width() { return canvasWidth; },
    set width(w: number) { canvasWidth = w; resizes++; },
    height: 0,
  };
  vi.stubGlobal("window", {
    addEventListener: () => {}, removeEventListener: () => {}, devicePixelRatio: 2,
  });
  vi.stubGlobal("requestAnimationFrame", (fn: () => void) => { frame = fn; return 1; });
  vi.stubGlobal("cancelAnimationFrame", () => {});
});
afterEach(() => vi.unstubAllGlobals());

it("keeps one canvas and still draws the latest telemetry", () => {
  render(1000);
  expect(resizes).toBe(1);
  render(1234);
  frame!();
  expect(resizes).toBe(1);
  expect(texts.at(-1)).toContain("1234m");
});

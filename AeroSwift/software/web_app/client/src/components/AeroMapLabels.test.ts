import { expect, it, vi } from "vitest";

const r = vi.hoisted(() => ({ canvas: null as unknown }));

vi.mock("react", () => {
  const api = {
    useRef: (init: unknown) => ({ current: init === null ? r.canvas : init }),
    useEffect: (fn: () => unknown) => void fn(),
  };
  return { ...api, default: api };
});
vi.mock("@/contexts/TelemetryContext", () => ({
  useTelemetry: () => ({
    // Parked at the SF vertiport
    activeVehicle: {
      model: "AS-1/2", phase: "SHUTDOWN", lat: 37.7749, lng: -122.4194,
      target_lat: 37.7749, target_lng: -122.4194, heading: 90, altitude: 0,
      airspeed: 0,
    },
  }),
}));

import { AeroMap } from "./AeroMap";

it("keeps the vehicle label clear of the vertiport name", () => {
  const y: Record<string, number> = {};
  const ctx = new Proxy({} as Record<string, unknown>, {
    get: (target, key: string) =>
      key === "fillText"
        ? (text: string, _x: number, at: number) => (y[text] = at)
        : (target[key] ?? (() => {})),
  });
  r.canvas = {
    getContext: () => ctx,
    parentElement: { clientWidth: 600, clientHeight: 400 },
  };
  vi.stubGlobal("window", { addEventListener: () => {} });
  vi.stubGlobal("requestAnimationFrame", () => 1);
  (AeroMap as unknown as (props: object) => unknown)({});
  vi.unstubAllGlobals();

  const lineHeight = 11;
  const name = y["HQ Vertiport SF"];
  expect(name - y["0m | 0km/h"]).toBeGreaterThanOrEqual(lineHeight);
  expect(y["0m | 0km/h"] - y["AS-1/2"]).toBeGreaterThanOrEqual(lineHeight);
});

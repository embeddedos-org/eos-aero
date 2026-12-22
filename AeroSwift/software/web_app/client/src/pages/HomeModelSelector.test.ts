import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  telemetry: {} as Record<string, unknown>,
  buttons: [] as Array<Record<string, any>>,
}));

vi.mock("@/contexts/TelemetryContext", () => ({
  useTelemetry: () => mocks.telemetry,
}));
vi.mock("@/components/AeroMap", () => ({ AeroMap: () => null }));
// Records the props of every Button, so a test can click one without a DOM.
vi.mock("@/components/ui/button", () => ({
  Button: ({ variant, size, ...props }: Record<string, any>) => {
    mocks.buttons.push({ variant, size, ...props });
    return createElement("button", props);
  },
}));

import Home from "./Home";

const vehicle = {
  id: "AGL-AS-001", model: "AS-1/2", name: "AeroSwift Personal",
  phase: "SHUTDOWN", battery_soc: 84.5, battery_voltage: 748.2,
  solar_power: 0, motor_power: 0, regen_power: 0, airspeed: 0, altitude: 0,
  vertical_speed: 0, heading: 90, lat: 37.7749, lng: -122.4194,
  target_lat: 37.7749, target_lng: -122.4194, is_locked: true,
  is_armed: false, cabin_temp: 21.5, wing_folded: true,
};
const sendControlCommand = vi.fn();

function html(overrides: Record<string, unknown> = {}) {
  mocks.buttons = [];
  mocks.telemetry = {
    vehicles: {}, selectedModel: "AS-1/2", setSelectedModel: vi.fn(),
    activeVehicle: vehicle, sendControlCommand, logMessages: ["first entry"],
    ...overrides,
  };
  return renderToStaticMarkup(createElement(Home));
}

beforeEach(() => sendControlCommand.mockClear());

const pressed = (page: string) =>
  [...page.matchAll(/<button[^>]*aria-pressed="(true|false)"[^>]*>([^<]*)/g)].map(
    (m) => [m[2], m[1]],
  );

describe("vehicle selector", () => {
  it("marks the selected vehicle as pressed", () => {
    expect(pressed(html())).toEqual([
      ["AS-1/2 PERSONAL", "true"],
      ["AS-10 TRANSIT", "false"],
    ]);
    expect(pressed(html({ selectedModel: "AS-10" }))).toEqual([
      ["AS-1/2 PERSONAL", "false"],
      ["AS-10 TRANSIT", "true"],
    ]);
  });
});

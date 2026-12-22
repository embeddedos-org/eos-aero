import { existsSync } from "node:fs";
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

describe("vehicle image", () => {
  it.each([
    ["AS-1/2", "/vehicles/personal.webp"],
    ["AS-10", "/vehicles/transit.webp"],
  ])("is a local file for %s", (model, src) => {
    const page = html({ activeVehicle: { ...vehicle, model, name: model } });
    expect(page).toMatch(
      new RegExp(`<img[^>]*src="${src}"[^>]*alt="Concept render of ${model}"`),
    );
    expect(page).not.toContain("cloudfront.net");
    expect(existsSync(`${__dirname}/../../public${src}`)).toBe(true);
  });
});

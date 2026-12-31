import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";

vi.mock("@/contexts/TelemetryContext", () => ({
  useTelemetry: () => ({
    activeVehicle: { model: "AS-10", phase: "CRUISE", lat: 37.7, lng: -122.4 },
  }),
}));

import { AeroMap } from "./AeroMap";

it("describes the vehicle on the map in text", () => {
  expect(renderToStaticMarkup(createElement(AeroMap))).toContain(
    'role="img" aria-label="Map: AS-10, CRUISE, at 37.700, -122.400"',
  );
});

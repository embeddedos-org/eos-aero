import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement } from "react";
import { afterEach, expect, it, vi } from "vitest";
import ErrorBoundary from "./ErrorBoundary";

function page() {
  const boundary = new ErrorBoundary({ children: null });
  const error = new Error("boom-detail");
  boundary.state = { hasError: true, error };
  return renderToStaticMarkup(boundary.render() as ReactElement);
}

afterEach(() => vi.unstubAllEnvs());

it("hides the stack in production", () => {
  vi.stubEnv("DEV", false);
  expect(page()).toContain("An unexpected error occurred.");
  expect(page()).not.toContain("boom-detail");
});

it("shows the stack in development", () => {
  vi.stubEnv("DEV", true);
  expect(page()).toContain("boom-detail");
});

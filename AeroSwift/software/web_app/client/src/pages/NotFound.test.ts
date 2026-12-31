import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";

vi.mock("wouter", () => ({ useLocation: () => ["/missing", vi.fn()] }));

import NotFound from "./NotFound";

it("uses theme tokens instead of a hard-coded light palette", () => {
  const page = renderToStaticMarkup(createElement(NotFound));
  expect(page).toContain("Page Not Found");
  expect(page).toContain("bg-background");
  expect(page).not.toMatch(/slate-|bg-white|bg-blue-/);
});

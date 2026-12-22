import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";

const seen = vi.hoisted(() => ({ theme: undefined as unknown }));
vi.mock("sonner", () => ({
  Toaster: (props: { theme: unknown }) => {
    seen.theme = props.theme;
    return null;
  },
}));

import { ThemeProvider } from "@/contexts/ThemeContext";
import { Toaster } from "./sonner";

it.each(["dark", "light"] as const)("uses the app's %s theme", (theme) => {
  renderToStaticMarkup(
    createElement(ThemeProvider, {
      defaultTheme: theme,
      children: createElement(Toaster),
    }),
  );
  expect(seen.theme).toBe(theme);
});

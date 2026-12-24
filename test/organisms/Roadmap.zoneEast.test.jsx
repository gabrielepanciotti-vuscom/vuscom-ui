import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

// before the imports: the date formatter is made when the module loads
vi.hoisted(() => { process.env.TZ = "Europe/Rome"; });

import { Roadmap } from "../../src/index.js";

it("east of Greenwich the days are still the ones written", () => {
  expect(new Date(0).getHours()).toBe(1); // the zone really is another one
  render(<Roadmap label="R" from="2026-12-01" weeks={2} today="2026-12-08" rows={[]} />);
  expect(screen.getByText("oggi, 8 dic")).toBeInTheDocument();
  expect(screen.getByText("1 dic")).toBeInTheDocument();
});

import { describe, it, expect } from "vitest";
import { projects } from "../src/data/projects";

describe("project data", () => {
  it("has unique ids and slugs", () => {
    expect(new Set(projects.map((p) => p.id)).size).toBe(projects.length);
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
  });
  it("only lists real projects with a verifiable link", () => {
    expect(projects.length).toBeGreaterThan(0);
    expect(
      projects.every(
        (p) => !p.placeholder && Boolean(p.liveUrl || p.repositoryUrl),
      ),
    ).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import toolSet from "./index";

describe("Gmail toolset", () => {
  it("registers expected child tools", () => {
    const manifest = toolSet.getUserToolManifest();
    const children = toolSet.getChildManifests();

    expect(manifest.pluginId).toBe("gmail");
    expect(manifest.version).toBe("0.1.0");
    expect(children.map((child) => child.id)).toEqual(["searchMessages", "getMessage", "sendEmail"]);
    expect(toolSet.getToolHandler("searchMessages")).toBeDefined();
    expect(toolSet.getToolHandler("getMessage")).toBeDefined();
    expect(toolSet.getToolHandler("sendEmail")).toBeDefined();
  });
});

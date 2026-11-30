import { describe, expect, it } from "vitest";
import { underDevelopmentFeatureForPage } from "../../src/client/UnderDevelopment";

describe("OpenPixel pages under development", () => {
  it("keeps the public multiplayer lobby browser available", () => {
    expect(
      underDevelopmentFeatureForPage("page-detailed-view"),
    ).toBeNull();
  });

  it("keeps only the explicitly unfinished menu pages gated", () => {
    expect(underDevelopmentFeatureForPage("page-account")).toBe(
      "authentication",
    );
    expect(underDevelopmentFeatureForPage("page-store")).toBe("store");
    expect(underDevelopmentFeatureForPage("page-inventory")).toBe(
      "inventory",
    );
    expect(underDevelopmentFeatureForPage("page-clan")).toBe("clans");
    expect(underDevelopmentFeatureForPage("page-ranked")).toBe("ranked");
  });
});

import { describe, expect, it } from "vitest";
import { illustrationKey } from "../../app/lib/productImage";

describe("illustrationKey", () => {
  it.each([
    [{ name: "Royal Silk Emulsion", unit: "Paint Shop", colour: "Brilliant White" }, "paint-white"],
    [{ name: "Gloss 4L", unit: "Paint Shop", colour: "Sky Blue" }, "paint-blue"],
    [{ name: "Eggshell Paint", unit: "Paint Shop", colour: "Golden" }, "paint-yellow"],
    [{ name: "Paint Brush 4in", unit: "Paint Shop" }, "tools"],
    [{ name: "Roller 9in", unit: "Paint Shop" }, "tools"],
    [{ name: "Farm Fresh Eggs", unit: "Poultry" }, "eggs"],
    [{ name: "Layers Mash 25kg", unit: "Poultry" }, "feed"],
    [{ name: "Guinea Corn", unit: "Crop Farm" }, "grain"],
    [{ name: "Yellow Maize", unit: "Crop Farm" }, "maize"],
    [{ name: "Mystery item", unit: "Hardware" }, "basket"],
  ])("%o -> %s", (product, key) => {
    expect(illustrationKey(product)).toBe(key);
  });
});

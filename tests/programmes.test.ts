import { describe, expect, it } from "vitest";
import { PROGRAMMES } from "../src/lib/programmes";

describe("offline programme catalogue", () => {
  it("ships several immediately usable sample programmes", () => {
    expect(PROGRAMMES.length).toBeGreaterThanOrEqual(8);
    expect(PROGRAMMES.filter((programme) => programme.kind === "binaural").length).toBeGreaterThanOrEqual(5);
    expect(PROGRAMMES.filter((programme) => programme.kind === "control").length).toBeGreaterThanOrEqual(2);
  });

  it("keeps tones and software gains within declared product boundaries", () => {
    for (const programme of PROGRAMMES) {
      expect(programme.carrierHz).toBeGreaterThanOrEqual(100);
      expect(programme.carrierHz).toBeLessThanOrEqual(1000);
      expect(programme.beatHz).toBeGreaterThanOrEqual(0);
      expect(programme.beatHz).toBeLessThanOrEqual(40);
      expect(programme.toneGain).toBeLessThanOrEqual(0.04);
      expect(programme.noiseGain).toBeLessThanOrEqual(0.04);
      expect(programme.durationMinutes).toBeGreaterThanOrEqual(5);
      expect(programme.durationMinutes).toBeLessThanOrEqual(15);
    }
  });

  it("uses zero interaural difference for every control", () => {
    for (const programme of PROGRAMMES.filter((item) => item.kind === "control")) {
      expect(programme.beatHz).toBe(0);
    }
  });
});

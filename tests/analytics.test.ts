import { describe, expect, it } from "vitest";
import { changeFor, recommendProgramme, summarise } from "../src/lib/analytics";
import type { SessionRecord } from "../src/lib/types";

function session(programmeId: string, preRating: number, postRating: number, helpfulness = 5, discomfort = false): SessionRecord {
  return {
    id: `${programmeId}-${Math.random()}`,
    programmeId,
    startedAt: "2026-07-12T00:00:00.000Z",
    completedAt: "2026-07-12T00:01:00.000Z",
    mode: "trial",
    plannedSeconds: 30,
    listenedSeconds: 30,
    preRating,
    postRating,
    helpfulness,
    discomfort,
  };
}

describe("outcome direction", () => {
  it("treats lower tension as improvement for calm programmes", () => {
    expect(changeFor(session("calm-arrival-10", 8, 3))).toBe(5);
  });

  it("treats higher readiness as improvement for preparation programmes", () => {
    expect(changeFor(session("therapy-readiness-12", 3, 8))).toBe(5);
  });
});

describe("local recommendations", () => {
  it("explores an untried programme before ranking prior responses", () => {
    const recommendation = recommendProgramme(
      [session("calm-arrival-10", 8, 2, 9)],
      "calm",
    );
    expect(recommendation.id).not.toBe("calm-arrival-10");
  });

  it("penalises discomfort when all candidates have observations", () => {
    const sessions = [
      session("calm-arrival-10", 8, 2, 9, true),
      session("gentle-unwind-6", 8, 4, 7),
      session("slow-settle-3", 8, 5, 7),
    ];
    expect(recommendProgramme(sessions, "calm").id).toBe("gentle-unwind-6");
    expect(summarise(sessions).find((item) => item.programmeId === "calm-arrival-10")?.discomfortCount).toBe(1);
  });
});

import { getProgramme, PROGRAMMES } from "./programmes";
import type { Goal, ProgrammeSummary, SessionRecord, SoundProgramme } from "./types";

export function changeFor(session: SessionRecord): number {
  const programme = getProgramme(session.programmeId);
  if (programme?.goal === "calm") return session.preRating - session.postRating;
  return session.postRating - session.preRating;
}

export function summarise(sessions: SessionRecord[]): ProgrammeSummary[] {
  return PROGRAMMES.map((programme) => {
    const matching = sessions.filter((session) => session.programmeId === programme.id);
    const totalChange = matching.reduce((sum, session) => sum + changeFor(session), 0);
    const totalHelpful = matching.reduce((sum, session) => sum + session.helpfulness, 0);
    return {
      programmeId: programme.id,
      count: matching.length,
      meanChange: matching.length ? totalChange / matching.length : 0,
      meanHelpfulness: matching.length ? totalHelpful / matching.length : 0,
      discomfortCount: matching.filter((session) => session.discomfort).length,
    };
  });
}

export function recommendProgramme(
  sessions: SessionRecord[],
  goal: Exclude<Goal, "control">,
): SoundProgramme {
  const candidates = PROGRAMMES.filter((programme) => programme.goal === goal);
  const summaries = summarise(sessions);
  const untried = candidates.find(
    (candidate) => !summaries.find((summary) => summary.programmeId === candidate.id)?.count,
  );
  if (untried) return untried;

  return [...candidates].sort((a, b) => {
    const aSummary = summaries.find((summary) => summary.programmeId === a.id)!;
    const bSummary = summaries.find((summary) => summary.programmeId === b.id)!;
    const aScore = aSummary.meanChange + aSummary.meanHelpfulness * 0.2 - aSummary.discomfortCount * 3;
    const bScore = bSummary.meanChange + bSummary.meanHelpfulness * 0.2 - bSummary.discomfortCount * 3;
    return bScore - aScore;
  })[0];
}

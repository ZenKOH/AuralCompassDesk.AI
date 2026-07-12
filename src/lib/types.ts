export type Goal = "calm" | "readiness" | "attention" | "control";
export type NoiseColour = "brown" | "pink" | "white" | "none";
export type ProgrammeKind = "binaural" | "control";

export interface SoundProgramme {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  goal: Goal;
  kind: ProgrammeKind;
  beatHz: number;
  carrierHz: number;
  toneGain: number;
  noiseGain: number;
  noiseColour: NoiseColour;
  durationMinutes: number;
  gradient: string;
  evidenceNote: string;
  caution?: string;
}

export interface SessionRecord {
  id: string;
  programmeId: string;
  startedAt: string;
  completedAt: string;
  mode: "trial" | "full";
  plannedSeconds: number;
  listenedSeconds: number;
  preRating: number;
  postRating: number;
  helpfulness: number;
  discomfort: boolean;
}

export interface AppState {
  schemaVersion: 1;
  onboarded: boolean;
  volume: number;
  sessions: SessionRecord[];
}

export interface ProgrammeSummary {
  programmeId: string;
  count: number;
  meanChange: number;
  meanHelpfulness: number;
  discomfortCount: number;
}

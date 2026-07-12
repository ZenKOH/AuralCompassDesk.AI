import type { AppState, SessionRecord } from "./types";

const STORAGE_KEY = "auralcompass-desk:v1";

export const EMPTY_STATE: AppState = {
  schemaVersion: 1,
  onboarded: false,
  volume: 0.2,
  sessions: [],
};

export function loadState(): AppState {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (!value) return EMPTY_STATE;
    const parsed = JSON.parse(value) as AppState;
    if (parsed.schemaVersion !== 1 || !Array.isArray(parsed.sessions)) return EMPTY_STATE;
    return parsed;
  } catch {
    return EMPTY_STATE;
  }
}

export function saveState(state: AppState): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function addSession(state: AppState, session: SessionRecord): AppState {
  return { ...state, sessions: [...state.sessions, session] };
}

export function exportPayload(state: AppState): string {
  return JSON.stringify(
    {
      product: "AuralCompass Desk AI",
      exportedAt: new Date().toISOString(),
      ...state,
    },
    null,
    2,
  );
}

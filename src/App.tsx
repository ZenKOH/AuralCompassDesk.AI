import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { changeFor, recommendProgramme, summarise } from "./lib/analytics";
import { OfflineAudioEngine, playChannelTest } from "./lib/audio";
import { getProgramme, PROGRAMMES, PROGRAMME_VERSION } from "./lib/programmes";
import { addSession, exportPayload, loadState, saveState } from "./lib/store";
import type { AppState, Goal, SessionRecord, SoundProgramme } from "./lib/types";

type Page = "library" | "history" | "guide";
type PlayerStage = "idle" | "playing" | "review";

function id(): string {
  return "randomUUID" in crypto
    ? crypto.randomUUID()
    : `session-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, "0")}`;
}

function goalLabel(goal: Goal): string {
  return { calm: "Unwind", readiness: "Prepare", attention: "Attention", control: "Control" }[goal];
}

function Scale({ value, onChange, low, high }: { value: number; onChange: (value: number) => void; low: string; high: string }) {
  return (
    <div className="scale">
      <strong>{value}<small>/10</small></strong>
      <div>
        <input type="range" min="0" max="10" value={value} onChange={(event) => onChange(Number(event.target.value))} />
        <span><i>{low}</i><i>{high}</i></span>
      </div>
    </div>
  );
}

function Logo() {
  return <div className="logo"><span>✦</span><div><strong>AuralCompass</strong><small>DESK · AI</small></div></div>;
}

export function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [page, setPage] = useState<Page>("library");
  const [selectedId, setSelectedId] = useState(PROGRAMMES[0].id);
  const [stage, setStage] = useState<PlayerStage>("idle");
  const [mode, setMode] = useState<"trial" | "full">("trial");
  const [preRating, setPreRating] = useState(5);
  const [postRating, setPostRating] = useState(5);
  const [helpfulness, setHelpfulness] = useState(5);
  const [discomfort, setDiscomfort] = useState(false);
  const [headphones, setHeadphones] = useState(false);
  const [safePlace, setSafePlace] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const [audioError, setAudioError] = useState("");
  const [version, setVersion] = useState("0.1.0");
  const engine = useRef<OfflineAudioEngine | null>(null);
  const startedAt = useRef<number | null>(null);
  const plannedSeconds = useRef(30);
  const programme = getProgramme(selectedId) ?? PROGRAMMES[0];

  useEffect(() => saveState(state), [state]);
  useEffect(() => {
    void window.auralCompass?.getVersion().then(setVersion);
  }, []);
  useEffect(() => {
    return () => { void engine.current?.stop(); };
  }, []);
  useEffect(() => {
    if (stage !== "playing" || remaining <= 0) return;
    const timer = window.setInterval(() => setRemaining((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [remaining, stage]);

  const finish = useCallback(async () => {
    await engine.current?.stop();
    engine.current = null;
    setPostRating(preRating);
    setStage("review");
  }, [preRating]);

  useEffect(() => {
    if (stage === "playing" && remaining === 0 && startedAt.current !== null) void finish();
  }, [finish, remaining, stage]);

  const summaries = useMemo(() => summarise(state.sessions), [state.sessions]);
  const recommendations = useMemo(
    () => (["calm", "readiness", "attention"] as const).map((goal) => recommendProgramme(state.sessions, goal)),
    [state.sessions],
  );

  function selectProgramme(next: SoundProgramme) {
    if (stage === "playing") return;
    setSelectedId(next.id);
    setStage("idle");
    setPreRating(5);
    setPostRating(5);
    setHelpfulness(5);
    setDiscomfort(false);
    setSafePlace(false);
    setAudioError("");
  }

  async function start() {
    if (!headphones || !safePlace) return;
    setAudioError("");
    try {
      const nextEngine = new OfflineAudioEngine();
      await nextEngine.start(programme, state.volume);
      engine.current = nextEngine;
      const seconds = mode === "trial" ? 30 : programme.durationMinutes * 60;
      plannedSeconds.current = seconds;
      startedAt.current = Date.now();
      setRemaining(seconds);
      setStage("playing");
    } catch (error) {
      setAudioError(error instanceof Error ? error.message : "The audio device could not start.");
    }
  }

  async function cancel() {
    startedAt.current = null;
    await engine.current?.stop();
    engine.current = null;
    setRemaining(0);
    setStage("idle");
  }

  function saveReview() {
    if (startedAt.current === null) return;
    const listened = Math.min(
      plannedSeconds.current,
      Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)),
    );
    const session: SessionRecord = {
      id: id(),
      programmeId: programme.id,
      startedAt: new Date(startedAt.current).toISOString(),
      completedAt: new Date().toISOString(),
      mode,
      plannedSeconds: plannedSeconds.current,
      listenedSeconds: listened,
      preRating,
      postRating,
      helpfulness,
      discomfort,
    };
    setState((current) => addSession(current, session));
    startedAt.current = null;
    setStage("idle");
    setSafePlace(false);
  }

  async function exportData() {
    const content = exportPayload(state);
    if (window.auralCompass) {
      await window.auralCompass.exportData(content);
      return;
    }
    const blob = new Blob([content], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "auralcompass-history.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  function clearHistory() {
    if (window.confirm("Delete all locally stored session history?")) {
      setState((current) => ({ ...current, sessions: [] }));
    }
  }

  if (!state.onboarded) {
    return (
      <main className="welcome">
        <div className="welcome-glow one" /><div className="welcome-glow two" />
        <section>
          <Logo />
          <div className="welcome-mark">✦</div>
          <p className="kicker">OFFLINE PERSONAL SOUND LAB</p>
          <h1>Listen. Compare.<br /><em>Learn what helps.</em></h1>
          <p className="welcome-copy">Eight locally generated sound programmes, private session history and no streaming or account required.</p>
          <div className="welcome-points">
            <div><span>01</span><p><strong>Use stereo headphones</strong>Different tones must remain separated between the ears.</p></div>
            <div><span>02</span><p><strong>Keep volume comfortable</strong>The app cannot measure the acoustic output of your headphones.</p></div>
            <div><span>03</span><p><strong>Use only in a safe place</strong>Never listen while driving, cycling or operating equipment.</p></div>
            <div><span>04</span><p><strong>General wellness only</strong>The programmes do not diagnose or treat a medical condition.</p></div>
          </div>
          <button className="primary wide" onClick={() => setState((current) => ({ ...current, onboarded: true }))}>Open the offline library <b>→</b></button>
        </section>
      </main>
    );
  }

  return (
    <div className="desktop-shell">
      <aside>
        <Logo />
        <nav>
          <button className={page === "library" ? "active" : ""} onClick={() => setPage("library")}><span>◫</span> Programme library</button>
          <button className={page === "history" ? "active" : ""} onClick={() => setPage("history")}><span>⌁</span> My observations</button>
          <button className={page === "guide" ? "active" : ""} onClick={() => setPage("guide")}><span>◇</span> Listening guide</button>
        </nav>
        <div className="offline-card"><i /><div><strong>Fully offline</strong><small>No cloud connection</small></div></div>
        <div className="sidebar-foot">v{version}<br />Protocol {PROGRAMME_VERSION}</div>
      </aside>

      <main className="workspace">
        {page === "library" && (
          <>
            <header className="workspace-header">
              <div><p className="kicker">SOUND PROGRAMMES</p><h1>Choose a condition to trial.</h1><p>Start with 30 seconds. Use the full session only if the sound remains comfortable.</p></div>
              <div className="session-count"><strong>{state.sessions.length}</strong><small>observations</small></div>
            </header>

            <section className="recommendations">
              <div><p className="kicker">LOCAL ADAPTIVE PICKS</p><h2>{state.sessions.length ? "Based on your saved responses" : "Start by exploring each goal"}</h2></div>
              {recommendations.map((item) => <button key={item.id} onClick={() => selectProgramme(item)}><i className={`dot ${item.gradient}`} /><span><small>{goalLabel(item.goal)}</small><strong>{item.title}</strong></span><b>→</b></button>)}
            </section>

            <div className="library-layout">
              <section className="programme-grid">
                {PROGRAMMES.map((item) => {
                  const summary = summaries.find((value) => value.programmeId === item.id)!;
                  return (
                    <button key={item.id} className={`programme-card ${selectedId === item.id ? "selected" : ""}`} onClick={() => selectProgramme(item)}>
                      <div className={`card-art ${item.gradient}`}><span>{item.kind === "control" ? "C" : item.beatHz}</span><small>{item.kind === "control" ? "CONTROL" : "Hz DIFFERENCE"}</small><div className="mini-wave">{Array.from({ length: 13 }).map((_, index) => <i key={index} />)}</div></div>
                      <div className="card-copy"><small>{goalLabel(item.goal)} · {item.durationMinutes} min</small><h3>{item.title}</h3><p>{item.subtitle}</p><div><span>{summary.count} trials</span><b>{summary.count ? `${summary.meanChange >= 0 ? "+" : ""}${summary.meanChange.toFixed(1)} change` : "Not tried"}</b></div></div>
                    </button>
                  );
                })}
              </section>

              <section className="player-panel">
                <div className={`player-art ${programme.gradient}`}>
                  <div className="large-wave">{Array.from({ length: 32 }).map((_, index) => <i key={index} style={{ animationDelay: `${index * -0.05}s` }} />)}</div>
                  <span>{programme.kind === "control" ? "CONTROL" : `${programme.beatHz} Hz`}</span>
                </div>
                <div className="player-copy">
                  <p className="kicker">SELECTED PROGRAMME</p><h2>{programme.title}</h2><p>{programme.description}</p>
                  <div className="protocol-chips"><span>{programme.carrierHz} Hz carrier</span><span>{programme.noiseColour} noise</span><span>{programme.kind}</span></div>
                  <div className="evidence-note"><b>Evidence boundary</b><p>{programme.evidenceNote}</p>{programme.caution && <p className="caution">{programme.caution}</p>}</div>

                  {stage === "idle" && <>
                    <div className="mode-switch"><button className={mode === "trial" ? "active" : ""} onClick={() => setMode("trial")}><strong>30-second trial</strong><small>Check comfort first</small></button><button className={mode === "full" ? "active" : ""} onClick={() => setMode("full")}><strong>Full programme</strong><small>{programme.durationMinutes} minutes</small></button></div>
                    <div className="pre-rating"><label>{programme.goal === "calm" ? "How tense do you feel now?" : "How ready or attentive do you feel now?"}</label><Scale value={preRating} onChange={setPreRating} low={programme.goal === "calm" ? "Calm" : "Low"} high={programme.goal === "calm" ? "Tense" : "High"} /></div>
                    <label className="check"><input type="checkbox" checked={headphones} onChange={(event) => setHeadphones(event.target.checked)} /><span>I am using stereo headphones.</span></label>
                    <label className="check"><input type="checkbox" checked={safePlace} onChange={(event) => setSafePlace(event.target.checked)} /><span>I am in a safe place and can stop if uncomfortable.</span></label>
                    {audioError && <p className="error">{audioError}</p>}
                    <button className="primary wide" disabled={!headphones || !safePlace} onClick={() => void start()}>Start {mode === "trial" ? "trial" : "programme"} <b>▶</b></button>
                  </>}

                  {stage === "playing" && <div className="playing"><p>NOW PLAYING · {mode.toUpperCase()}</p><strong>{clock(remaining)}</strong><input type="range" min="0.04" max="0.42" step="0.01" value={state.volume} onChange={(event) => { const volume = Number(event.target.value); setState((current) => ({ ...current, volume })); engine.current?.setVolume(volume); }} /><span>Quiet <i>In-app level</i> Louder</span><button className="secondary" onClick={() => void finish()}>Finish and review</button><button className="text-button" onClick={() => void cancel()}>Cancel without saving</button></div>}

                  {stage === "review" && <div className="review"><h3>Record your response</h3><label>{programme.goal === "calm" ? "How tense do you feel now?" : "How ready or attentive do you feel now?"}</label><Scale value={postRating} onChange={setPostRating} low={programme.goal === "calm" ? "Calm" : "Low"} high={programme.goal === "calm" ? "Tense" : "High"} /><label>How helpful did the sound feel?</label><Scale value={helpfulness} onChange={setHelpfulness} low="Not helpful" high="Very helpful" /><label className="check"><input type="checkbox" checked={discomfort} onChange={(event) => setDiscomfort(event.target.checked)} /><span>I experienced discomfort or an unwanted response.</span></label><button className="primary wide" onClick={saveReview}>Save observation <b>✓</b></button></div>}
                </div>
              </section>
            </div>
          </>
        )}

        {page === "history" && (
          <section className="history-page">
            <header className="workspace-header"><div><p className="kicker">LOCAL HISTORY</p><h1>Your observations.</h1><p>Results stay on this computer unless you export them.</p></div><div className="history-actions"><button onClick={() => void exportData()}>Export JSON</button><button className="danger" onClick={clearHistory}>Delete history</button></div></header>
            {state.sessions.length === 0 ? <div className="empty"><span>⌁</span><h2>No observations yet</h2><p>Complete a programme or 30-second trial to begin comparing responses.</p><button className="primary" onClick={() => setPage("library")}>Open library</button></div> : <div className="history-table"><div className="table-head"><span>Programme</span><span>Date</span><span>Mode</span><span>Change</span><span>Helpful</span><span>Comfort</span></div>{[...state.sessions].reverse().map((session) => { const item = getProgramme(session.programmeId); const change = changeFor(session); return <div className="table-row" key={session.id}><strong>{item?.title ?? session.programmeId}</strong><span>{new Date(session.completedAt).toLocaleString()}</span><span>{session.mode}</span><b className={change >= 0 ? "positive" : "negative"}>{change >= 0 ? "+" : ""}{change}</b><span>{session.helpfulness}/10</span><span>{session.discomfort ? "Review" : "No issue"}</span></div>; })}</div>}
          </section>
        )}

        {page === "guide" && (
          <section className="guide-page">
            <header className="workspace-header"><div><p className="kicker">LISTENING GUIDE</p><h1>Safe, reproducible listening.</h1><p>Generated locally. No internet connection or audio files required.</p></div></header>
            <div className="guide-grid">
              <article><span>01</span><h2>Verify stereo</h2><p>You should hear each test in only the named ear. If not, check your audio balance or headphones.</p><div className="channel-buttons"><button onClick={() => void playChannelTest("left", state.volume)}>Test left</button><button onClick={() => void playChannelTest("right", state.volume)}>Test right</button></div></article>
              <article><span>02</span><h2>Keep it comfortable</h2><p>Start with low device volume. Software volume is not a calibrated decibel measurement.</p><input type="range" min="0.04" max="0.42" step="0.01" value={state.volume} onChange={(event) => setState((current) => ({ ...current, volume: Number(event.target.value) }))} /></article>
              <article><span>03</span><h2>Stop when needed</h2><p>Stop immediately if you experience discomfort, dizziness, headache, agitation or ringing in the ears.</p></article>
              <article><span>04</span><h2>Compare controls</h2><p>A positive experience does not prove that the binaural difference caused it. Trial the matched and ambient controls.</p></article>
            </div>
            <div className="boundary"><p className="kicker">IMPORTANT BOUNDARY</p><h2>AuralCompass Desk AI is a general-wellness research prototype.</h2><p>It does not diagnose or treat anxiety, pain, insomnia, attention disorders or neurological conditions. People with epilepsy, sound-triggered symptoms or significant hearing conditions should seek professional advice before experimenting with auditory stimulation.</p></div>
          </section>
        )}
      </main>
    </div>
  );
}

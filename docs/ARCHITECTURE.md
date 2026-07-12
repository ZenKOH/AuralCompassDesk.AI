# Desktop architecture

```mermaid
flowchart LR
    UI["Sandboxed React renderer"] --> AUDIO["Local Web Audio engine"]
    UI --> STORE["Local session history"]
    UI --> REC["Transparent recommendation logic"]
    PRELOAD["Narrow preload bridge"] --> EXPORT["Native save dialog"]
    UI --> PRELOAD
    MAIN["Electron main process"] --> PRELOAD
```

## Security boundary

The `BrowserWindow` uses:

- `contextIsolation: true`;
- `nodeIntegration: false`;
- `sandbox: true`;
- a restrictive content security policy;
- blocked renderer navigation; and
- a preload bridge exposing only application version and explicit JSON export.

The renderer cannot access the file system or arbitrary Electron APIs.

## Offline operation

No application feature requires a network connection. Programme audio is generated from versioned parameters using oscillators, separate stereo channels and locally generated noise buffers.

For carrier frequency (f_c) and interaural difference (f_b):

\[
f_L = f_c - \frac{f_b}{2}, \qquad f_R = f_c + \frac{f_b}{2}
\]

Control programmes either use identical frequencies in both channels or omit carrier tones.

## Local recommendation logic

The first objective is exploration: the engine recommends an untried programme for the selected goal. Once all programmes for a goal have observations, it ranks them using:

- directionally normalised pre/post change;
- subjective helpfulness; and
- a discomfort penalty.

This transparent rule is intentionally modest. It does not infer a diagnosis, claim causal efficacy or conceal uncertainty behind an unexplained score.

## Packaging

`electron-builder` creates:

- macOS DMG and ZIP;
- Windows NSIS and portable executables; and
- Linux AppImage and Debian packages.

GitHub Actions builds unsigned test artefacts. Public production release requires appropriate code-signing and notarisation credentials.

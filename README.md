# AuralCompass Desk AI

**AuralCompass Desk AI is a fully offline desktop sound laboratory for macOS, Windows and Linux.** It generates binaural and matched-control audio locally, lets users trial several reproducible programmes, and stores ratings and observations only on the computer.

> Status: `v0.1.0` offline research MVP. General wellness only; not a medical device or substitute for professional care.

## What is included

- Secure Electron desktop shell with context isolation and renderer sandboxing
- No streaming, account, analytics service or cloud dependency
- Eight built-in sample programmes
- 30-second trials and full programme sessions
- Deterministic stereo carrier generation through the Web Audio API
- Brown, pink and white locally generated masking noise
- Independent left/right headphone tests
- Conservative in-app gain, gradual ramping and immediate stop control
- Pre/post ratings, subjective helpfulness and discomfort capture
- Local adaptive recommendations that can favour a control or unexplored condition
- Private local history, JSON export and complete deletion
- Cross-platform installer workflows for macOS, Windows and Linux
- Automated protocol, recommendation, TypeScript, lint and production-build checks

## Included programmes

| Programme | Difference | Carrier | Duration | Purpose |
|---|---:|---:|---:|---|
| Calm Arrival | 10 Hz | 220 Hz | 10 min | Exploratory relaxation |
| Gentle Unwind | 6 Hz | 220 Hz | 15 min | Slower relaxation condition |
| Slow Settle | 3 Hz | 250 Hz | 12 min | Slow-frequency comparison |
| Therapy Readiness | 12 Hz | 240 Hz | 8 min | Preparation before exercise or therapy |
| Quiet Focus Trial | 16 Hz | 300 Hz | 10 min | Short attention comparison |
| Gamma Attention Trial | 40 Hz | 340 Hz | 8 min | Research-inspired attention condition |
| Matched Tone Control | 0 Hz | 220 Hz | 10 min | Same tone in both ears |
| Ambient Control | None | None | 10 min | Masking noise without carrier tones |

The programmes are synthesised at playback time. They are not copyrighted music recordings and do not require audio downloads.

## Product boundary

AuralCompass Desk AI supports personal wellness experiments. It does not claim to:

- treat anxiety, pain, insomnia or an attention disorder;
- cause a therapeutic brain state;
- improve neurological or motor recovery;
- work consistently for every listener; or
- replace medical, psychological or rehabilitation care.

Positive, neutral and negative responses are all valid observations. Cognitive findings for binaural beats are mixed, which is why the application includes matched and ambient controls.

## Run locally

Requirements:

- Node.js 22 or later
- npm
- stereo headphones for listening tests

```bash
npm install
npm run dev
```

## Verify the project

```bash
npm run check
```

This runs linting, renderer and Electron type checks, tests, and production builds.

## Build an unpacked desktop application

```bash
npm run dist:dir
```

## Build installers

```bash
npm run dist
```

Installers must normally be built on their target operating system. The GitHub release workflow builds unsigned artefacts on macOS, Windows and Linux. Production distribution should add Apple notarisation and Windows code signing.

## Repository structure

```text
electron/             Secure main process and narrow preload bridge
src/App.tsx           Desktop product workflow
src/lib/audio.ts      Offline stereo audio synthesis
src/lib/programmes.ts Versioned sample programme catalogue
src/lib/analytics.ts  Transparent local recommendations and summaries
src/lib/store.ts      Local history and export
tests/                Protocol and recommendation tests
docs/                 Architecture, safety and delivery documentation
.github/workflows/    CI and cross-platform packaging
```

## Data privacy

Session history is stored in Electron/Chromium local storage. Export is explicitly initiated by the user through a native save dialog. Do not enter participant names, diagnoses or clinical notes into development fixtures or GitHub issues.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Programme catalogue](docs/PROGRAMMES.md)
- [Safety and claims](docs/SAFETY_AND_CLAIMS.md)
- [Roadmap](docs/ROADMAP.md)
- [Security](SECURITY.md)
- [Contributing](CONTRIBUTING.md)

## Ownership

Copyright © 2026 Zen KOH. All rights reserved. No licence is granted for copying, distribution or commercial use unless stated in writing.

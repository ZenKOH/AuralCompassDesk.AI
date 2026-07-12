# Programme catalogue

Version: `desk-0.1`

## Programme design principles

1. Every condition is reproducible from source-controlled parameters.
2. Users can hear a 30-second trial before a full session.
3. All tone gains are capped at or below 0.04 before the master volume control.
4. Session duration is limited to 5–15 minutes in the catalogue.
5. Controls are first-class programmes, not hidden or treated as failures.
6. Programme names describe intended experiments, not guaranteed outcomes.

## Parameters

| ID | Left/right construction | Masker | Boundary |
|---|---|---|---|
| `calm-arrival-10` | 215 / 225 Hz | Pink | Exploratory relaxation |
| `gentle-unwind-6` | 217 / 223 Hz | Brown | Exploratory relaxation |
| `slow-settle-3` | 248.5 / 251.5 Hz | Brown | Not an insomnia treatment |
| `therapy-readiness-12` | 234 / 246 Hz | Pink | Readiness, not recovery |
| `quiet-focus-16` | 292 / 308 Hz | White | Cognitive evidence is mixed |
| `gamma-attention-40` | 320 / 360 Hz | White | Research condition, not prescription |
| `matched-tone-control` | 220 / 220 Hz | Pink | No interaural difference |
| `ambient-control` | No carrier | Pink | Audio-only control |

## Future catalogue changes

Any frequency, gain, masker, ramp, duration or public-description change requires:

- a protocol-version update;
- automated-test updates;
- documented rationale;
- listening and spectral verification; and
- safety and claims review.

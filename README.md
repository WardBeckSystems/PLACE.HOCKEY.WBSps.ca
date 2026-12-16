# PLACE.HOCKEY.WBSps.ca

The **HOCKEY** of the Ward-Beck XTM (the footer's SPORTS drop-up): like the STAGE, a place to mix in, here an ice rink in its barn: the rink across the screen inside the boards, the stands rising all round; the listener at centre ice.

| | |
|---|---|
| Where a position stands | Panned as the [ARENA](https://github.com/WardBeckSystems/PLACE.ARENA.WBSps.ca) round the listener. How far away it stands is how **late** (36 × 20 m to the stands) and how much of the **barn** (a long reverb) it sends. Home: the faceoff, wingers, defence, the goalies, the benches, the crowd. |
| How tall it stands | How loud: flat = OFF … +10 dB. |

The bucket is ten modules: the HOCKEY eight wide (M456), the POSITION picked (M456B) and the MASTER (M477, 2.0 / 4.0 / 5.1).
`web/index.ts` is the place; the bucket, faces, camera and hand are the XTM's venue kit (`src/modules/venue`, the sports'
common part `sport.ts`). The Audio Tap mixes ([PLACE.STAGE.WBSps.ca](https://github.com/WardBeckSystems/PLACE.STAGE.WBSps.ca)
`rust/venues`, `/api/hockey`) to `wbs-hockey-mix`, with its own AES67 transmitter.

## Files

| File | Job |
|---|---|
| `web/index.ts` | The place (`HOCKEY`: its shape, home positions, speakers and floor) and its view (`HockeyView`) |
| `test/module-test.json` | The view, the models and the API keys that `tools/module-test.mjs` of the XTM checks |

Test procedure and link check: [TEST.md](TEST.md).

## Licence

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).

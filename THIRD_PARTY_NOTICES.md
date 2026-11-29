# Third-Party Software and Dataset Notices

This project incorporates third-party open-source software libraries, pre-trained neural network architectures, and research datasets. Below are the required attributions, copyright notices, and license terms.

---

## 1. Third-Party Software and Machine Learning Frameworks

### YOLO26n / Ultralytics
- **Repository:** [https://github.com/ultralytics/ultralytics](https://github.com/ultralytics/ultralytics)
- **License:** GNU Affero General Public License v3.0 (AGPL-3.0)
- **Copyright:** Copyright (c) Ultralytics Inc. All rights reserved.
- **Notice:** This project utilizes neural network architectures and export tooling provided by Ultralytics under the AGPL-3.0 license.

### onnxruntime-web
- **Repository:** [https://github.com/Microsoft/onnxruntime](https://github.com/Microsoft/onnxruntime)
- **License:** MIT License
- **Copyright:** Copyright (c) Microsoft Corporation. All rights reserved.
- **Notice:** Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

### MediaPipe Tasks Vision
- **Repository:** [https://github.com/google-ai-edge/mediapipe](https://github.com/google-ai-edge/mediapipe)
- **License:** Apache License, Version 2.0
- **Copyright:** Copyright 2023 The MediaPipe Authors.
- **Notice:** Licensed under the Apache License, Version 2.0 (the "License"); you may not use this file except in compliance with the License. You may obtain a copy of the License at http://www.apache.org/licenses/LICENSE-2.0.

---

## 2. Research Datasets Attribution and Licenses

The following research datasets are utilized in training and evaluating MoNUI-7 hand detection and rescue models:

### A1: HANDS RGB-D v2
- **DOI:** [10.17632/ndrczc35bt.2](https://data.mendeley.com/datasets/ndrczc35bt/2)
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0)
- **Attribution:** Dataset provided by Mendeley Data contributors under CC BY 4.0.

### A2: IPN Hand + HandS
- **URL:** [https://gibranbenitez.github.io/IPN_Hand/](https://gibranbenitez.github.io/IPN_Hand/)
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) (Data) / MIT (Code)
- **Attribution:** G. Benitez-Garcia et al., "IPN Hand: A Dataset for Online Gesture Recognition with Background Movement", 2020.

### A3: HandGesture-5G v2
- **DOI:** [10.17632/wj25crzdbm.2](https://data.mendeley.com/datasets/wj25crzdbm/2)
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0)
- **Attribution:** Dataset provided under CC BY 4.0 on Mendeley Data.

### A4: Natural RGB v3
- **DOI:** [10.17632/n66hhk695h.3](https://data.mendeley.com/datasets/n66hhk695h/3)
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0)
- **Attribution:** Dataset provided under CC BY 4.0 on Mendeley Data.

### A5: bxr7 v2
- **DOI:** [10.17632/bxr7kx84y6.2](https://data.mendeley.com/datasets/bxr7kx84y6/2)
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0)
- **Attribution:** Dataset provided under CC BY 4.0 on Mendeley Data.

### A6: BISINDO v2
- **DOI:** [10.17632/235c78xbmk.2](https://data.mendeley.com/datasets/235c78xbmk/2)
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0)
- **Attribution:** Indonesian Sign Language (BISINDO) dataset provided under CC BY 4.0.

### A8: Open Images V7 (Human hand)
- **URL:** [https://storage.googleapis.com/openimages/web/factsfigures_v7.html](https://storage.googleapis.com/openimages/web/factsfigures_v7.html)
- **License:** Annotations licensed under CC BY 4.0 by Google LLC; Images licensed under CC BY 2.0.
- **Attribution:** Open Images V7 dataset contributors and Google LLC.

### A10: Depth Camera D435
- **DOI:** [10.17632/8ffrgcmjkm/1](https://data.mendeley.com/datasets/8ffrgcmjkm/1)
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0)
- **Attribution:** RealSense D435 RGB-D dataset provided under CC BY 4.0 on Mendeley Data.

### A13: HaGRID v2 (HAnd Gesture Recognition Image Dataset)
- **Repository:** [https://github.com/hukenovs/hagrid](https://github.com/hukenovs/hagrid)
- **License:** Custom Open Public License (CC BY-SA 4.0 Derivative, ShareAlike)
- **Attribution:** A. Kapitanov et al., "HaGRID -- HAnd Gesture Recognition Image Dataset", 2022-2024.

---

## 3. Fonts

The following fonts are self-hosted locally in `frontend/implementation/public/fonts/` (decoded from sandbox r8.3, without external CDN requests):

### Bowlby One (`BowlbyOne-Regular.woff2`)
- **Designer / Author:** Vernon Adams
- **License:** SIL Open Font License 1.1 (OFL-1.1) — [https://openfontlicense.org/](https://openfontlicense.org/)
- **File:** `frontend/implementation/public/fonts/BowlbyOne-Regular.woff2` (21536 B)
- **SHA-256:** `e2f3c84b26df8512d2cda4a9595e278e67b3efc86c5866b0a89ac45a16625e35`
- **Notice:** Self-hosted from sandbox r8.3 without CDN under the terms of the SIL Open Font License, Version 1.1.

### Hanken Grotesk Variable (`HankenGrotesk-Variable.woff2`)
- **Designer / Author:** Hanken Design Co. (Alfredo Marco Pradil)
- **License:** SIL Open Font License 1.1 (OFL-1.1) — [https://openfontlicense.org/](https://openfontlicense.org/)
- **File:** `frontend/implementation/public/fonts/HankenGrotesk-Variable.woff2` (34704 B)
- **SHA-256:** `e9201eddf1d41d0b62253295d869ce3cf65768f7102b797f02c7f8c876b4a9d5`
- **Notice:** Self-hosted from sandbox r8.3 without CDN under the terms of the SIL Open Font License, Version 1.1.

---

## 4. Audio (sound effects and ambience)

All audio in `frontend/implementation/public/audio/` (95 files, Opus in Ogg, about 5.5 MiB) is made from **real recordings and human-made music released under Creative Commons Zero 1.0 (public domain dedication)** by their authors on Freesound, OpenGameArt and the Internet Archive. The licence was read on each item's own page before use (evidence in `frontend/implementation/tools/audio-foley/sources.json` and `music_sources.json`). The material was edited in this repository (trim, filter, level, fades, loop crossfade; `tools/audio-foley/build_foley.py`).

- **No synthesised sound, no AI audio model, no attribution-licensed (CC-BY) material.** An earlier synthetic soundtrack and effect set was removed (Owner feedback: it did not sound like a sketchbook).
- **License:** the sources are CC0 1.0 (no attribution required; listed below as provenance). The edited assets are distributed with this repository under its licence (GNU AGPL-3.0, `LICENSE.md`).
- **Provenance and checksums:** per-asset table in `frontend/implementation/docs/audio/AUDIO_ASSET_MANIFEST.md`; unedited source previews of the sound effects in `frontend/implementation/tools/audio-foley/raw/` (the music originals are large and are not stored in Git; re-download from the pages listed below).
- **Sources** (id, author, title; ids starting `oga-`/`ia-`/`fs-` are music tracks):
- lmbubec — "Springboard A.wav" — [119793](https://freesound.org/people/lmbubec/sounds/119793/) — CC0 1.0
- deleted_user_2104797 — "Twang_15.wav" — [148980](https://freesound.org/people/deleted_user_2104797/sounds/148980/) — CC0 1.0
- semccab — "paper slide.wav" — [154403](https://freesound.org/people/semccab/sounds/154403/) — CC0 1.0
- soundpost — "Swish.aif" — [173272](https://freesound.org/people/soundpost/sounds/173272/) — CC0 1.0
- sseletskyy — "pencil_start_02.wav" — [180443](https://freesound.org/people/sseletskyy/sounds/180443/) — CC0 1.0
- deathpie — "cardDrop2.wav" — [19244](https://freesound.org/people/deathpie/sounds/19244/) — CC0 1.0
- supersnd — "turning page 2" — [215743](https://freesound.org/people/supersnd/sounds/215743/) — CC0 1.0
- vmgraw — "Marker Cap Click" — [235616](https://freesound.org/people/vmgraw/sounds/235616/) — CC0 1.0
- Druminfected — "Metronome.wav" — [250552](https://freesound.org/people/Druminfected/sounds/250552/) — CC0 1.0
- radwoc — "piecz_14.wav" — [256763](https://freesound.org/people/radwoc/sounds/256763/) — CC0 1.0
- WasabiWielder — "Paper Crumple 3" — [334200](https://freesound.org/people/WasabiWielder/sounds/334200/) — CC0 1.0
- amholma — "Paper Flap" — [344356](https://freesound.org/people/amholma/sounds/344356/) — CC0 1.0
- cabled_mess — "Glockenspiel_45_f4_03" — [348923](https://freesound.org/people/cabled_mess/sounds/348923/) — CC0 1.0
- newagesoup — "open-cardboard-box-compartment.wav" — [364740](https://freesound.org/people/newagesoup/sounds/364740/) — CC0 1.0
- newagesoup — "hit-tap-strike-cardboard-box-13-times.wav" — [364932](https://freesound.org/people/newagesoup/sounds/364932/) — CC0 1.0
- akennedybrewer — "Fabric Flap.wav" — [389170](https://freesound.org/people/akennedybrewer/sounds/389170/) — CC0 1.0
- _stubb — "Wing Flap 2.wav" — [389633](https://freesound.org/people/_stubb/sounds/389633/) — CC0 1.0
- ssierra1202 — "cloth flap" — [391945](https://freesound.org/people/ssierra1202/sounds/391945/) — CC0 1.0
- Anthousai — "plastic - bubble wrap - single pop.wav" — [399334](https://freesound.org/people/Anthousai/sounds/399334/) — CC0 1.0
- 1475061 — "Book Close.wav" — [411058](https://freesound.org/people/1475061/sounds/411058/) — CC0 1.0
- Macsat-Rd — "Medium G#.wav" — [420498](https://freesound.org/people/Macsat-Rd/sounds/420498/) — CC0 1.0
- GiocoSound — "Footstep_Wood_Toe_1.wav" — [421153](https://freesound.org/people/GiocoSound/sounds/421153/) — CC0 1.0
- nemaavla — "Kalimba G5.wav" — [441143](https://freesound.org/people/nemaavla/sounds/441143/) — CC0 1.0
- Breviceps — "Shuffle cards" — [447918](https://freesound.org/people/Breviceps/sounds/447918/) — CC0 1.0
- Breviceps — "Unfold a map" — [447931](https://freesound.org/people/Breviceps/sounds/447931/) — CC0 1.0
- toddcircle — "pencil on paper scribble.wav" — [451646](https://freesound.org/people/toddcircle/sounds/451646/) — CC0 1.0
- leonelmail — "Paper crumpling and wadding into a ball softly 2" — [461694](https://freesound.org/people/leonelmail/sounds/461694/) — CC0 1.0
- CalGre — "Backpack Drop.wav" — [467118](https://freesound.org/people/CalGre/sounds/467118/) — CC0 1.0
- Atrius1 — "55_Coger_Foto.wav (Sliding Paper)" — [470189](https://freesound.org/people/Atrius1/sounds/470189/) — CC0 1.0
- I.fekry — "traditional stamp.wav" — [470710](https://freesound.org/people/I.fekry/sounds/470710/) — CC0 1.0
- Keegan_Miner — "Sticky Note.mp3" — [474580](https://freesound.org/people/Keegan_Miner/sounds/474580/) — CC0 1.0
- Joao_Janz — "Wooden Desk Hit 3_11" — [485238](https://freesound.org/people/Joao_Janz/sounds/485238/) — CC0 1.0
- falcospizaetus — "TearingPaper11" — [489968](https://freesound.org/people/falcospizaetus/sounds/489968/) — CC0 1.0
- JonasTisell — "Whoosh (Clothing Drag)" — [496188](https://freesound.org/people/JonasTisell/sounds/496188/) — CC0 1.0
- 12062703 — "Pencil and Paper.mp3" — [502499](https://freesound.org/people/12062703/sounds/502499/) — CC0 1.0
- Joao_Janz — "Wood Floor Classic Shoe Footstep 1_10" — [504020](https://freesound.org/people/Joao_Janz/sounds/504020/) — CC0 1.0
- drooler — "crumple-05.ogg" — [508598](https://freesound.org/people/drooler/sounds/508598/) — CC0 1.0
- pbimal — "clock-tick-01.flac" — [534094](https://freesound.org/people/pbimal/sounds/534094/) — CC0 1.0
- dvdfu — "Kalimba C2" — [536550](https://freesound.org/people/dvdfu/sounds/536550/) — CC0 1.0
- XanTheRock — "Page Turning" — [537872](https://freesound.org/people/XanTheRock/sounds/537872/) — CC0 1.0
- Joao_Janz — "Tiny_Soft_Lay_Down_Wood_Table_12.wav" — [551921](https://freesound.org/people/Joao_Janz/sounds/551921/) — CC0 1.0
- Joao_Janz — "Draw_Square_Pencil_2_02.wav" — [553028](https://freesound.org/people/Joao_Janz/sounds/553028/) — CC0 1.0
- hackerb9 — "gust-mono.wav" — [555246](https://freesound.org/people/hackerb9/sounds/555246/) — CC0 1.0
- el_boss — "Playing Card Deal Variation 1" — [571577](https://freesound.org/people/el_boss/sounds/571577/) — CC0 1.0
- taure — "tiptoe.wav" — [575315](https://freesound.org/people/taure/sounds/575315/) — CC0 1.0
- kleinemaus_7788 — "paper_wave.wav" — [606969](https://freesound.org/people/kleinemaus_7788/sounds/606969/) — CC0 1.0
- kstargio — "waterbloop.mp3" — [611642](https://freesound.org/people/kstargio/sounds/611642/) — CC0 1.0
- angelikipanart — "Hand Air Woosh.wav" — [618772](https://freesound.org/people/angelikipanart/sounds/618772/) — CC0 1.0
- Flem0527 — "Singular Page Turn.wav" — [630019](https://freesound.org/people/Flem0527/sounds/630019/) — CC0 1.0
- el_boss — "Sharpie Marker Cap Open and Shut" — [669920](https://freesound.org/people/el_boss/sounds/669920/) — CC0 1.0
- AidanSounds — "Wooden Tap" — [704935](https://freesound.org/people/AidanSounds/sounds/704935/) — CC0 1.0
- Soup_UnderScore — "Wooden Wind Chime in Breeze SFX" — [708025](https://freesound.org/people/Soup_UnderScore/sounds/708025/) — CC0 1.0
- JoMungus — "Rubber band twang" — [718596](https://freesound.org/people/JoMungus/sounds/718596/) — CC0 1.0
- Spaghetto87 — "paper_rustling_03" — [731484](https://freesound.org/people/Spaghetto87/sounds/731484/) — CC0 1.0
- GoatsheadCastle — "Tapping fingers on a table top different speeds" — [741616](https://freesound.org/people/GoatsheadCastle/sounds/741616/) — CC0 1.0
- NoisyRedFox — "SingleKnock_Wood" — [742356](https://freesound.org/people/NoisyRedFox/sounds/742356/) — CC0 1.0
- WaltzOfTheWifi — "Masking Tape Short Piece" — [742620](https://freesound.org/people/WaltzOfTheWifi/sounds/742620/) — CC0 1.0
- IENBA — "Quiet Indoor Roomtone" — [751315](https://freesound.org/people/IENBA/sounds/751315/) — CC0 1.0
- Vrymaa — "Paper - Eraser" — [753279](https://freesound.org/people/Vrymaa/sounds/753279/) — CC0 1.0
- HenKonen — "Wine cork" — [757257](https://freesound.org/people/HenKonen/sounds/757257/) — CC0 1.0
- Elusive Passages — "pen tap on coaster" — [774658](https://freesound.org/people/Elusive%20Passages/sounds/774658/) — CC0 1.0
- RealSquink — "Card Deal" — [787405](https://freesound.org/people/RealSquink/sounds/787405/) — CC0 1.0
- NicolasLikesThisWebsite496 — "PageTurn" — [811255](https://freesound.org/people/NicolasLikesThisWebsite496/sounds/811255/) — CC0 1.0
- pierreluclandry — "Turning a page in a book" — [840192](https://freesound.org/people/pierreluclandry/sounds/840192/) — CC0 1.0
- Robo9418 — "Small Puddle Splash" — [841834](https://freesound.org/people/Robo9418/sounds/841834/) — CC0 1.0
- rubindaniel — "Soft breeze at Budaorsi koparok - No2" — [844818](https://freesound.org/people/rubindaniel/sounds/844818/) — CC0 1.0
- el_boss — "Fishing Lure Plop Water - Game SFX (2 or 2)" — [853279](https://freesound.org/people/el_boss/sounds/853279/) — CC0 1.0
- KoimeMatsuchiya — "Soft Impact - Pillow Hit" — [872227](https://freesound.org/people/KoimeMatsuchiya/sounds/872227/) — CC0 1.0
- Hotlavaman — "Magic mallet.wav by Hotlavaman" — [fs-349201](https://freesound.org/people/Hotlavaman/sounds/349201/) — CC0 1.0
- nomiqbomi — "Vibraphone Sting by nomiqbomi" — [fs-578406](https://freesound.org/people/nomiqbomi/sounds/578406/) — CC0 1.0
- avreference — "Piano jingle by avreference" — [fs-743132](https://freesound.org/people/avreference/sounds/743132/) — CC0 1.0
- f-r-a-g-i-l-e — "moonlit piano and bells loop by f-r-a-g-i-l-e" — [fs-862467](https://freesound.org/people/f-r-a-g-i-l-e/sounds/862467/) — CC0 1.0
- Kimiko Ishizaka (performer), J.S. Bach (composer) — "The Open Goldberg Variations (Kimiko Ishizaka)" — [ia-goldberg-aria](https://archive.org/details/OpenGoldbergVariations) — CC0 1.0
- Tsorthan Grove — "Afternoon Nap" — [oga-afternoon-nap](https://opengameart.org/content/afternoon-nap) — CC0 1.0
- Loyalty Freak Music — "Balance" — [oga-balance-komiku](https://opengameart.org/content/balance-0) — CC0 1.0
- Kistol — "Bluebonnet" — [oga-bluebonnet](https://opengameart.org/content/bluebonnet) — CC0 1.0
- Kistol — "Etirwer" — [oga-etirwer](https://opengameart.org/content/etirwer) — CC0 1.0
- Kistol — "Forget Me Not" — [oga-forget-me-not](https://opengameart.org/content/forget-me-not) — CC0 1.0
- Tsorthan Grove — "Pale Season" — [oga-pale-season](https://opengameart.org/content/pale-season) — CC0 1.0
- extenz — "Short kalimba loop" — [oga-short-kalimba-loop](https://opengameart.org/content/short-kalimba-loop) — CC0 1.0
- Trex0n — "A Small Fire Will Do (Calming Loop)" — [oga-small-fire](https://opengameart.org/content/a-small-fire-will-do-calming-loop) — CC0 1.0
- StarNinjas — "Ukulele Forest (Beginning, Loop and End)" — [oga-ukulele-forest](https://opengameart.org/content/ukulele-forest-beginning-loop-and-end) — CC0 1.0
- **Build-time tooling (not shipped):** NumPy and SciPy (BSD-3-Clause), FFmpeg/libopus (invoked as an external program).

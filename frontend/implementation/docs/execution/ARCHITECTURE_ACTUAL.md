# Actual Architecture — `frontend/implementation/` (Style 2.0)

> Sumber kebenaran teknis adalah kode sumber aktual di `main` (sinkron dengan `dev-can`; `0.41.0-alpha`).
> Acuan visual & maskot: [`docs/design/VISUAL-STYLE.md`](../../../../docs/design/VISUAL-STYLE.md) dan [`docs/design/MOMO.md`](../../../../docs/design/MOMO.md).
> Riwayat addendum lama (0.17–0.26) diarsipkan di [`docs/history/frontend-docs/execution-handoffs/`](../../../../docs/history/frontend-docs/execution-handoffs/).

Static-export Next.js 14 app (`output: "export"`, tanpa kode server) + React 18 + KAPLAY 3001 + `@mediapipe/tasks-vision`.

## 1. Empat Lapisan Client-Side (Can)

| Lapisan (IT) | Path Kanonik | Tanggung Jawab |
|---|---|---|
| **Presentation / UI (Style 2.0)** | `app/*`, `app/globals.css`, `app/styles/{fonts,tokens,surfaces,nui,momo,momo-character,thinman}.css`, `src/features/{cover,tutorial,level-select,world,canvas,ending,shared}/*`, `src/components/{momo,thinman,onboarding,ui}/*` | Layar static export, cascade CSS deterministik 7 partial (scoped `[data-ui="style-2"]`), Momo outline-free (tampilan hanya di `momo-character.css`, posisi/balon di `momo.css`, class `.s2-momo`), Thinman Dual-Version (GSAP), `DreamLoader`, WebP Style 2.0 |
| **Game Engine / Simulation (60fps)** | `src/game/*`, `src/game/runtime/*`, `src/game/character/*` | Runtime KAPLAY 3001 (`kaplay-runtime.ts`), `stage-geometry.ts` (800×450), placement, collider, `JumpAssist` (coyote/buffer 100 ms), `integrated-scene.ts`. `legacy-scene.ts` tetap dipertahankan hanya untuk `tests/game/runtime-density.test.ts` |
| **Edge Input / Perception** | `src/nui/{core,react,sources,runtime,dev}/*`, `src/camera/*`, `src/input/*`, `src/components/nui-lab/*` | MediaPipe WASM hand tracking di browser (*client-side ML*), eksklusivitas kamera vs pointer, `hand-worker-warmup.ts`, fallback pointer/sentuh/keyboard. **Frame kamera dilarang dikirim ke server** |
| **Domain & API Adapter** | `src/app/{SketchbookApp,SketchbookShell,state-machine,routes,route-guard}.*`, `src/app/hooks/*`, `src/domain/*`, `src/api/*`, `src/prediction/*`, `src/events/*`, `src/config/*` | Flow `level-entry → drawing → predicting → evaluating → falling → placing → gameplay → complete`, Accept/Correct/Override (Redraw = recovery), `MockPredictionProvider` vs `PartnerHttpProvider`, `OutboxQueue` (IndexedDB), saklar tombol Lewati (`src/config/skip-button.ts`) |

## 2. Koneksi 3 Lapis Game Engine KAPLAY ↔ Visual Style 2.0 (`WorldScreen.tsx`)

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ LAPIS 3 (Depan)   : WorldVectorLayer.tsx                                │
│                     ThinmanRig Style 2.0 (GSAP) & kreasi siswa          │
│                     (generateSketchSvg) + pill label borderless         │
├─────────────────────────────────────────────────────────────────────────┤
│ LAPIS 2 (Tengah)  : <canvas width="800" height="450"> (KAPLAY 3001)     │
│                     Latar transparan [0,0,0,0] (integrated-scene.ts),   │
│                     physics 60fps, emit onVisualSync() ke Lapis 3       │
├─────────────────────────────────────────────────────────────────────────┤
│ LAPIS 1 (Belakang): SketchbookStageLayer.tsx                            │
│                     WebP Style 2.0 (stage_1..3_cutout.webp, awan, asap) │
└─────────────────────────────────────────────────────────────────────────┘
```

## 3. Alur Data & Invarian Kunci

`pointer|hand → StrokeStore → DrawingInput → provider.predict() → Top-3 {label, confidence} → Accept/Correct/Override → finalLabel → behavior (solid/danger/unresolved) → WorldCreation → KAPLAY body/hazard → outcome → OutboxQueue`

- Redraw tidak pernah memicu `decision_made`; Correct hanya rank 2/3; Override hanya label di luar Top-3.
- Provider gagal tidak pernah mengarang prediksi; mode mock selalu ditandai jujur.
- `window.__skb*` test hooks mati kecuali `NEXT_PUBLIC_TEST_HOOKS=1`.
- Konstanta physics (walk 200, jump 520, g 1600, body 24×40) dijaga konsisten.
- Tampilan Momo dijaga `tests/features/shared/momo-style-2.test.ts`; seluruh CSS Style 2.0 (kecuali `thinman.css`) dijaga `tests/features/shared/style-2-guard.test.ts`.
- Aset runtime: `public/assets/stages/*.webp`, `public/fonts/*.woff2` (self-hosted `Bowlby One` & `Hanken Grotesk`), `public/mediapipe/*`, `public/models/*`.
- Telemetri `src/events/` mati secara default tanpa `NEXT_PUBLIC_EVENT_ENDPOINT`.
- Batas struktural saat ini: level fixture lokal (`levels.ts`), progres unlock client-side (`localStorage`), dan uji webcam fisik / tablet SMP masih perlu verifikasi perangkat nyata.

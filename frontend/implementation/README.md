# Sketchbook Universe — Student Game (`frontend/implementation/`)

Aplikasi game siswa **Style 2.0** (`[data-ui="style-2"]`) berbasis **Next.js 14** (*static export* ke `out/`), **React 18**, **KAPLAY 3001**, dan **MediaPipe WASM** (tanpa kode server; seluruh komunikasi ke backend Dias lewat `contracts/API_INVENTORY.md`).

## Empat Lapisan Client-Side (Can)

| Lapisan | Folder | Tanggung Jawab |
|---|---|---|
| Presentation / UI | `app/`, `src/features/`, `src/components/` | Layar Style 2.0, `MomoAvatar`/`MomoStage`, `ThinmanRig`, `DreamLoader` |
| Game Engine (60fps) | `src/game/` | KAPLAY 3001 transparan, physics, collider, geometri stage 800×450 |
| Edge Input / Perception | `src/nui/`, `src/camera/`, `src/input/` | Webcam, MediaPipe WASM (*client-side ML*), pointer/touch (tanpa kirim frame ke server) |
| Domain & API Adapter | `src/domain/`, `src/api/`, `src/prediction/`, `src/events/` | State machine HITL, localized copy, `OutboxQueue` IndexedDB, HTTP client |

## Perintah Cepat

```bash
cd frontend/implementation
npm ci                                 # pasang dependency dari lockfile
npm run dev                            # http://localhost:3000 (mock prediction)
npm run typecheck                      # cek TypeScript
npm run lint                           # ESLint
npm test                               # Vitest unit tests
NEXT_PUBLIC_TEST_HOOKS=0 npm run build # static export -> out/ (29 halaman)
```

## Dokumen Acuan

- SOP frontend: [`AGENTS.md`](AGENTS.md)
- Desain visual & maskot tunggal: [`docs/design/VISUAL-STYLE.md`](../../docs/design/VISUAL-STYLE.md) dan [`docs/design/MOMO.md`](../../docs/design/MOMO.md)
- Arsitektur teknis aktual: [`docs/execution/ARCHITECTURE_ACTUAL.md`](docs/execution/ARCHITECTURE_ACTUAL.md)
- Runbook build, test, & E2E: [`docs/execution/RUN_GUIDE.md`](docs/execution/RUN_GUIDE.md)
- Saklar tombol "Lewati": [`docs/SKIP_BUTTON.md`](../../docs/SKIP_BUTTON.md)
- Profil smoothing menggambar (cam `3x`, pointer `8x`): [`contexts/can/docs/DRAWING_SMOOTHING.md`](../../contexts/can/docs/DRAWING_SMOOTHING.md)

---
name: style2-dev-stack
description: >-
  Run, build, debug, and verify Sketchbook Universe (hitl-momo) across
  Style 2.0 UI, hand-worker coldstart warmup, and the local live stack (:3000 + :5800)
  without altering production Caddy configs. Use when starting local servers, running
  Style 2.0 / E2E checks, or diagnosing Keras/ONNX/Caddy environment issues.
---

# Sketchbook Universe (Style 2.0) Local Dev & Verification Runbook

Acuan visual & maskot: [`docs/design/VISUAL-STYLE.md`](../../../docs/design/VISUAL-STYLE.md) dan [`docs/design/MOMO.md`](../../../docs/design/MOMO.md).

## 1. Caddy vs. Local Dev Topology
- `deploy/Caddyfile` dan `deploy/Caddyfile.dev` menyajikan static export Next.js (`out/`, `output: "export"`) + FastAPI (`/api/*`, `/predict`, `/health`) + admin (`/admin*`) pada satu origin untuk Docker dan Cloudflare Tunnel (tanpa perlu CORS di produksi).
- **Jangan mengubah `deploy/` untuk pengujian lokal.** Tanpa Caddy, sajikan `frontend/implementation/out` di `:3000` dan backend Uvicorn Dias di `:5800` dengan `CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000`.

## 2. Backend Dias di Windows (Kompatibilitas Keras 3.12+)
- Bobot MobileNetV2 dapat merujuk kwargs layer/initializer lama (`GlorotUniform`: `input_axes`/`output_axes`; `BatchNormalization`: `renorm*`; `Dense`: `quantization_config`).
- Saat menjalankan Uvicorn langsung di luar Docker pada Windows, bungkus `from_config` classmethods tersebut sebelum mengimpor `backend.app.main:app`, serta set `TF_ENABLE_ONEDNN_OPTS=0` + `AI_DIFFICULTY_ENABLED=0` kecuali saat menguji AI difficulty.

## 3. Hand Worker Warmup & Guardrail Input Eksklusif
- `src/app/hand-worker-warmup.ts` (bersama `src/camera/landmarker-warmup.ts` dan `src/nui/runtime/worker/hand.worker.ts`) melakukan pre-download WASM + `hand_landmarker.task` dan warmup frame kosong sebelum `READY`.
- Aktifkan `yoloEnabled` hanya bila `process.env.NEXT_PUBLIC_MONUI_YOLO === "1"` dan model ONNX lokal tersedia (mencegah error 404 di console).
- Jaga eksklusivitas kamera vs mouse (`nui.getStatus().handAttached`): komponen interaktif dengan handler pointer/click (`GuessRing`, `CardWalk`, `useRibbonShelf`, dll.) wajib memblokir klik mouse saat `handAttached === true`.

## 4. Urutan Build & Verifikasi (`frontend/implementation/`)
1. `npm run typecheck` dan `npx eslint --max-warnings 0` pada file `src/` yang diubah.
2. **Guard tests Style 2.0 & Momo:** `npx vitest run tests/features/shared/momo-style-2.test.ts tests/features/shared/style-2-guard.test.ts`.
3. **Production static build:** `NEXT_PUBLIC_TEST_HOOKS=0 npm run build` (`29/29` halaman statis ke `out/`).
4. **Live Partner Build (`:3000` + `:5800`):** rebuild `out/` dengan `NEXT_PUBLIC_TEST_HOOKS=0 NEXT_PUBLIC_DEV_TOOLS=0 NEXT_PUBLIC_PREDICTION_MODE=partner NEXT_PUBLIC_PREDICTION_ENDPOINT=http://127.0.0.1:5800/predict NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:5800`, lalu verifikasi `/predict` HTTP 200.
5. **E2E flow:** bila diminta, build dengan `NEXT_PUBLIC_TEST_HOOKS=1 NEXT_PUBLIC_DEV_TOOLS=1 NEXT_PUBLIC_PREDICTION_MODE=mock` lalu jalankan skrip E2E game siswa yang ada di folder `e2e/` (`"Level"`, nol `"Bab"`, satu `#cam-pip`).
6. Jaga `git status` bersih sesudahnya (mis. pulihkan fixture export yang tersentuh Vitest bila kotor).

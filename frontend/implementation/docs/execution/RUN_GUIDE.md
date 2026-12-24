# Run Guide — `frontend/implementation/` (Style 2.0)

> Satu-satunya runbook build, test, dan E2E frontend game siswa (`dev-can`, `0.40.19-alpha`).
> Untuk setup full-stack dengan backend/admin/Caddy, baca [`SETUP.md`](../../../../SETUP.md).
> Arsip handoff & verifikasi lama disimpan di [`docs/history/frontend-docs/execution-handoffs/`](../../../../docs/history/frontend-docs/execution-handoffs/).

## Prasyarat & Install

Node.js ≥ 20 (Dockerfile memakai `node:20-alpine`; DEV diuji Node 22). Selalu pasang dependency dengan `npm ci` di `frontend/implementation/`.

```bash
cd frontend/implementation
npm ci
npm run dev   # http://localhost:3000 (prediksi mock)
```

## Build Lokal & Produksi

```bash
# 1. Build produksi (static export -> ./out, 29 halaman)
NEXT_PUBLIC_TEST_HOOKS=0 npm run build

# 2. Build lokal tersambung backend Dias (127.0.0.1:8000)
# Jalankan backend dulu: CORS_ORIGINS=http://localhost:3000,http://localhost:3002 uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
npm run build:local
```

Kontrak endpoint & payload: [`contracts/API_INVENTORY.md`](../../../../contracts/API_INVENTORY.md).
Saklar tombol "Lewati" (`Alt+Q`): [`docs/SKIP_BUTTON.md`](../../../../docs/SKIP_BUTTON.md).

## Quality Gates & Guard Tests

```bash
npm run typecheck
npm run lint
npm test
# Guard tests Style 2.0 & Momo (wajib lulus setiap edit UI/CSS/Momo):
npx vitest run tests/features/shared/momo-style-2.test.ts tests/features/shared/style-2-guard.test.ts
# Suite integrasi kontrak & layar utama:
npx vitest run tests/features/shared/paper-overlay.test.tsx tests/features/shared/hand-reacquire-alert.test.tsx tests/features/cover/cover-screen.test.tsx tests/features/ending/ending-screen.test.tsx tests/app/i2-integration.test.tsx tests/api/contract-fixtures.test.ts
```

## E2E & Audit Browser

Seluruh skrip menyajikan `./out`, jadi build terlebih dahulu (set `CHROMIUM_PATH` bila perlu):

```bash
# Alur game siswa (build dengan NEXT_PUBLIC_TEST_HOOKS=1 NEXT_PUBLIC_DEV_TOOLS=1 NEXT_PUBLIC_SKIP_BUTTON=0 NEXT_PUBLIC_PREDICTION_MODE=mock)
node e2e/r83/r83-flow.mjs
node e2e/normal-journey.mjs    # Onboarding -> L1 -> L2 -> L3 -> Ending (NO_VIDEO=1 untuk skip video)
node e2e/recovery-paths.mjs    # fall -> retry -> win, hazard -> Redraw -> reposition -> win
node e2e/mediapipe-probe.mjs   # probe init/lifecycle MediaPipe dengan kamera palsu (bukan tangan nyata)
```

*(Catatan: folder skrip `e2e/r83/` dipertahankan namanya agar runner tidak berubah.)*

## Catatan Verifikasi

- Nama panggilan diketik langsung di `DreamLoader`; alur onboarding tidak memakai STT maupun penggaris (`D-20261126-03`).
- Pisahkan kelas bukti secara jujur: `UNIT_ONLY`, `MOCK_MODEL`, `REAL_MODEL`, browser E2E, dan kamera fisik (`NOT_TESTED` bila tidak ada perangkat).
- Perubahan UI/Momo wajib dicek visual via screenshot (bandingkan dengan cover, pastikan Momo tanpa outline dan 0 border/shadow gaya lama).

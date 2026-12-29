/**
 * HTTP client adapter for Sketchbook Universe MEEGA+ survey backend endpoints.
 * Base URL defaults to same-origin when NEXT_PUBLIC_API_BASE_URL is unset.
 */

import type { SchoolOption, SurveySubmissionPayload } from "./questions";

export interface SurveySubmissionResponse {
  id: number;
  created_at: string;
}

export function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/+$/, "");
}

export async function fetchSchools(signal?: AbortSignal): Promise<SchoolOption[]> {
  const url = `${getApiBaseUrl()}/api/survei/schools`;
  const res = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
    ...(signal ? { signal } : {}),
  });
  if (!res.ok) {
    throw new Error(`Gagal memuat daftar sekolah (${res.status}).`);
  }
  const data: unknown = await res.json();
  if (!Array.isArray(data)) return [];
  return data.filter(
    (item): item is SchoolOption =>
      typeof item === "object" &&
      item !== null &&
      typeof (item as { id?: unknown }).id === "number" &&
      typeof (item as { name?: unknown }).name === "string",
  );
}

export async function submitSurvey(
  payload: SurveySubmissionPayload,
): Promise<SurveySubmissionResponse> {
  const url = `${getApiBaseUrl()}/api/survei/submissions`;
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      "Koneksi ke server terputus. Jawabanmu tetap tersimpan aman di perangkat ini—silakan coba kirim lagi ya.",
    );
  }

  if (!res.ok) {
    let detail = "";
    try {
      const errBody: unknown = await res.json();
      if (
        typeof errBody === "object" &&
        errBody !== null &&
        typeof (errBody as { detail?: unknown }).detail === "string"
      ) {
        detail = (errBody as { detail: string }).detail;
      }
    } catch {
      // Ignore non-JSON error body
    }
    throw new Error(
      detail ||
        `Gagal mengirim jawaban (kode ${res.status}). Jawabanmu tetap tersimpan aman, silakan coba lagi.`,
    );
  }

  const data: unknown = await res.json();
  if (
    typeof data === "object" &&
    data !== null &&
    typeof (data as { id?: unknown }).id === "number" &&
    typeof (data as { created_at?: unknown }).created_at === "string"
  ) {
    return data as SurveySubmissionResponse;
  }

  throw new Error("Respons server tidak sesuai format. Silakan coba lagi.");
}

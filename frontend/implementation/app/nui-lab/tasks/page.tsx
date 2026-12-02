import type { Metadata } from "next";
import { TaskBenchPage } from "@/src/components/nui-lab/tasks/TaskBenchPage";

export const metadata: Metadata = {
  title: "Uji Tugas Interaksi Tangan · NUI Lab",
  robots: { index: false, follow: false },
};

/** Benchmark berperintah tiga tingkat interaksi (ground truth per percobaan). Lihat docs/execution/NUI_TASK_BENCH_HANDOFF_2026-12-02.md. */
export default function NuiTaskBenchRoute() {
  return <TaskBenchPage />;
}

// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { R83Bubble } from "@/src/features/shared/R83Bubble";

describe("R83Bubble opacity regression (never stuck at partial opacity after text swap)", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("keeps full opacity: 1 when text updates mid-entrance before fade completes", () => {
    const rect = { left: 40, top: 520, right: 160, bottom: 680, width: 120, height: 160 };
    const { rerender } = render(
      <R83Bubble text="Buat **Level 1**, kamu bisa gambar salah satu benda ini." anchor="corner" getMomoRect={() => rect} visible />,
    );
    const bubble = screen.getByRole("status");
    bubble.style.opacity = "0.42";

    rerender(
      <R83Bubble text="Sudah selesai? Tunjuk **Tebak Gambarku** di kiri atas, lalu cubit dan tahan." anchor="corner" getMomoRect={() => rect} visible />,
    );

    expect(bubble.style.opacity).toBe("");
    expect(bubble.classList.contains("is-visible")).toBe(true);
  });
});

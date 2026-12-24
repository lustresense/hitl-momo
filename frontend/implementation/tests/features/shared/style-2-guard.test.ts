import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "../../..");

function collectCssFiles(dir: string): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectCssFiles(full));
    } else if (entry.isFile() && entry.name.endsWith(".css")) {
      results.push(full);
    }
  }
  return results;
}

function getScopedCssFiles(): string[] {
  return [
    ...collectCssFiles(path.join(ROOT, "app/styles")),
    ...collectCssFiles(path.join(ROOT, "src")),
  ].filter((file) => path.basename(file) !== "thinman.css");
}

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

describe("Style 2.0 CSS Guardrails (all CSS except thinman.css)", () => {
  const files = getScopedCssFiles();

  it("finds active stylesheet files to guard", () => {
    expect(files.length).toBeGreaterThan(10);
  });

  it("contains zero hard-offset 0-blur box-shadows or drop-shadows", () => {
    const boxShadowXy = /box-shadow\s*:[^;]*\b[1-9]\d*px\s+[1-9]\d*px\s+0(?:px)?\b/i;
    const boxShadow0y = /box-shadow\s*:[^;]*\b0(?:px)?\s+[1-9]\d*px\s+0(?:px)?\b/i;
    const boxShadowX0 = /box-shadow\s*:[^;]*\b[1-9]\d*px\s+0(?:px)?\s+0(?:px)?\b/i;
    const dropShadow0 = /drop-shadow\([^)]*\b(?:[1-9]\d*px\s+[1-9]\d*px|0(?:px)?\s+[1-9]\d*px)\s+0(?:px)?\b/i;
    const violations: string[] = [];

    for (const file of files) {
      const content = stripComments(fs.readFileSync(file, "utf8"));
      const rel = path.relative(ROOT, file);
      if (boxShadowXy.test(content) || boxShadow0y.test(content) || boxShadowX0.test(content)) {
        violations.push(`${rel}: hard-offset 0-blur box-shadow`);
      }
      if (dropShadow0.test(content)) {
        violations.push(`${rel}: hard-offset 0-blur drop-shadow`);
      }
    }
    expect(violations).toEqual([]);
  });

  it("contains zero thick dark ink borders on UI surfaces", () => {
    const thickInkBorder =
      /border(?:-(?:top|bottom|left|right))?\s*:\s*(?:1\.5|[2-9](?:\.\d+)?)px\s+solid\s+(?:#(?:000|111|181818|000000|111111|3a3d44)\b|var\(--(?:nb-ink|ink|lab-border)\))/i;
    const violations: string[] = [];

    for (const file of files) {
      const content = stripComments(fs.readFileSync(file, "utf8"));
      if (thickInkBorder.test(content)) {
        violations.push(path.relative(ROOT, file));
      }
    }
    expect(violations).toEqual([]);
  });

  it("contains zero legacy webfont names (Plus Jakarta Sans / Inter)", () => {
    const legacyFont = /\b(?:Plus Jakarta Sans|Inter)\b/i;
    const violations: string[] = [];

    for (const file of files) {
      const content = stripComments(fs.readFileSync(file, "utf8"));
      if (legacyFont.test(content)) {
        violations.push(path.relative(ROOT, file));
      }
    }
    expect(violations).toEqual([]);
  });

  it("contains zero stray .bm-brand dead selectors", () => {
    const violations: string[] = [];
    for (const file of files) {
      const content = stripComments(fs.readFileSync(file, "utf8"));
      if (/\.bm-brand\b/.test(content)) {
        violations.push(path.relative(ROOT, file));
      }
    }
    expect(violations).toEqual([]);
  });
});

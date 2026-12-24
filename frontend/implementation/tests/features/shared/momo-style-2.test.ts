import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "../../..");
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

/** Penjaga: gaya Momo lama (outline cokelat/hitam, CSS tambalan) tidak boleh kembali. */
describe("Momo Style 2.0 guard", () => {
  it.each([
    "src/components/momo/momo-engine.ts",
    "src/components/onboarding/DreamLoader.tsx",
    "src/components/onboarding/DreamLoader.css",
  ])("%s tidak memakai tinta gelap lama", (rel) => {
    expect(read(rel)).not.toMatch(/#2e0d06|#380c02/i);
  });

  it("hanya momo-character.css yang mengatur bayangan Momo", () => {
    const dir = path.join(ROOT, "app/styles");
    const momoSelector = /(\.s2-momo|#momo|#dr-momo|#dr-mg|#dr-w[lr])(?![\w-])[^{}]*\{[^}]*\b(filter|fill|stroke)\s*:/;
    const offenders = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".css") && f !== "momo-character.css")
      .filter((f) => momoSelector.test(fs.readFileSync(path.join(dir, f), "utf8")));
    expect(offenders).toEqual([]);
  });
});

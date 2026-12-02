#!/usr/bin/env python3
"""Tests for the TOON -> retrieval pipeline, offline and without extra packages."""
import importlib.util
import os
import tempfile
import unittest
from pathlib import Path
from unittest import mock

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("nui_archive_updater", HERE / "update_archive.py")
archive = importlib.util.module_from_spec(spec)
spec.loader.exec_module(archive)


def session(number, text="Drawing with webcam"):
    return {
        "number": number,
        "title": f"NUI Lab {number}",
        "source_path": f"imported://nui-{number}.md",
        "source_chat": "",
        "source_blob_sha": "0123456789abcdef",
        "preamble": "",
        "images": [],
        "messages": [
            {"speaker": "user", "timestamp": "2026-11-19 10:00:00", "text": text},
            {"speaker": "assistant", "timestamp": None, "text": "Reply"}
        ],
    }


class ArchivePipelineTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.originals = (archive.ROOT, archive.TOON, archive.OUT, archive.INDEX)
        archive.ROOT = self.root
        archive.TOON = self.root / "NUI_LAB_HISTORY.toon"
        archive.OUT = self.root / "retrieval" / "chunks"
        archive.INDEX = self.root / "retrieval" / "INDEX.md"
        self.addCleanup(self.restore)
        (self.root / "images").mkdir()

    def restore(self):
        archive.ROOT, archive.TOON, archive.OUT, archive.INDEX = self.originals

    def test_round_trip_and_read_only_check(self):
        data = [session(2), session(1, "Old unique research topic")]
        archive.TOON.write_text(archive.make_toon(data), encoding="utf-8")
        parsed = archive.read_toon()
        self.assertEqual([s["number"] for s in parsed], [2, 1])
        expected = archive.render_outputs(parsed)
        self.assertEqual(archive.publish(expected), len(expected))
        before = {p: (self.root / p).read_bytes() for p in expected}
        archive.check_outputs(expected)
        self.assertEqual(before, {p: (self.root / p).read_bytes() for p in expected})
        changed = next(p for p in expected if "chunks" in p.parts)
        (self.root / changed).write_text("corrupt", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "STALE"):
            archive.check_outputs(expected)
        self.assertEqual(archive.publish(expected), 1)
        archive.check_outputs(expected)

    def test_duplicate_retrieval_is_signposted_not_deleted(self):
        data = [session(2), session(1)]
        expected = archive.render_outputs(data)
        map_text = expected[Path("retrieval/MAP.md")]
        self.assertIn("2/2", map_text)
        self.assertIn("0/2", map_text)
        self.assertEqual(len([p for p in expected if "chunks" in p.parts]), 2)
        self.assertEqual(sum(len(s["messages"]) for s in data), 4)

    def test_import_uses_one_canonical_toon(self):
        md = self.root / "export.md"
        md.write_text(
            "> From: https://chatgpt.com/c/test\n\n"
            "# you asked\nmessage time: 2026-11-19 12:00:00\n\nPlease test canvas\n"
            "# chatgpt response\nAnswer\n",
            encoding="utf-8",
        )
        data, images = archive.get_import(md, 3, None)
        self.assertEqual(len(data["messages"]), 2)
        self.assertEqual(images, [])
        self.assertEqual(data["number"], 3)
        self.assertIn("imported://", data["source_path"])

    def _export(self, body):
        md = self.root / "claude-export.md"
        md.write_text(body, encoding="utf-8")
        return md

    def test_import_accepts_claude_and_google_search_headings(self):
        md = self._export(
            "> From: https://claude.ai/chat/test\n\n"
            "# you asked\nmessage time: 2026-11-19 18:22:00\n\nHalo\n\n---\n\n"
            "# googlesearch response\n\nJawaban search\n\n---\n\n"
            "# you asked\n\nLanjut\n\n---\n\n"
            "# claude response\n\nJawaban claude\n"
        )
        data, images = archive.get_import(md, 6, None)
        self.assertEqual([m["speaker"] for m in data["messages"]], ["user", "assistant", "user", "assistant"])
        self.assertEqual(data["source_chat"], "https://claude.ai/chat/test")
        self.assertEqual(images, [])

    def test_import_extracts_inline_images_and_fingerprints_original(self):
        import base64, hashlib
        png = b"\x89PNG\r\n\x1a\n" + b"x" * 8
        webp = b"RIFF\x10\x00\x00\x00WEBPVP8 "
        jpg = b"\xff\xd8\xff\xe0" + b"y" * 8
        enc = lambda b: base64.b64encode(b).decode()
        body = (
            "# you asked\n\n![image](data:image/webp;base64," + enc(webp) + ")\n\n---\n\n"
            "# claude response\n\n![image](data:image/jpeg;base64," + enc(jpg) + ")\n"
            "dan ![image](data:image/png;base64," + enc(png) + ")\n"
        )
        md = self._export(body)
        data, images = archive.get_import(md, 6, None)
        names = [n for n, _ in images]
        self.assertEqual(names, ["image-001.webp", "image-002.jpg", "image-003.png"])
        self.assertEqual(dict(images)["image-002.jpg"], jpg)
        text = data["messages"][0]["text"] + data["messages"][1]["text"]
        self.assertNotIn("base64", text)
        self.assertIn("![image](images/nui-lab-6-image-001.webp)", text)
        self.assertIn("images/nui-lab-6-image-003.png", text)
        self.assertEqual(data["images"], [f"images/nui-lab-6-{n}" for n in names])
        raw = body.encode("utf-8")
        self.assertEqual(data["source_blob_sha"],
                         hashlib.sha1(b"blob " + str(len(raw)).encode() + b"\0" + raw).hexdigest())

    def test_inline_image_with_wrong_magic_or_unsupported_type_rejected(self):
        import base64
        bad = base64.b64encode(b"not an image at all").decode()
        md = self._export("# you asked\n\n![i](data:image/webp;base64," + bad + ")\n")
        with self.assertRaisesRegex(ValueError, "not a valid webp"):
            archive.get_import(md, 6, None)
        md = self._export("# you asked\n\n![i](data:image/svg+xml;base64," + bad + ")\n")
        with self.assertRaisesRegex(ValueError, "Unsupported inline image"):
            archive.get_import(md, 6, None)

    def test_check_images_accepts_webp_and_jpg_references(self):
        (self.root / "images" / "nui-lab-1-image-001.webp").write_bytes(b"RIFF....WEBP")
        (self.root / "images" / "nui-lab-1-image-002.jpg").write_bytes(b"\xff\xd8\xff")
        data = [session(1, "a images/nui-lab-1-image-001.webp b images/nui-lab-1-image-002.jpg")]
        data[0]["images"] = ["images/nui-lab-1-image-001.webp", "images/nui-lab-1-image-002.jpg"]
        archive.check_images(data)
        data[0]["messages"][0]["text"] = "images/nui-lab-1-image-009.webp"
        with self.assertRaisesRegex(ValueError, "Dangling image"):
            archive.check_images(data)

    def test_missing_image_ref_rejected(self):
        data = [session(1, "See images/nui-lab-1-image-002.png")]
        with self.assertRaisesRegex(ValueError, "Dangling image"):
            archive.check_images(data)

    def test_publish_rolls_back_after_normal_write_error(self):
        original = self.root / "retrieval" / "INDEX.md"
        original.parent.mkdir(parents=True, exist_ok=True)
        original.write_text("old", encoding="utf-8")
        data = {
            Path("retrieval/INDEX.md"): "new",
            Path("retrieval/MAP.md"): "new map",
        }
        real_replace = os.replace
        calls = [0]

        def fail_second(src, dest):
            calls[0] += 1
            if calls[0] == 2:
                raise OSError("simulated disk error")
            return real_replace(src, dest)

        with mock.patch.object(archive.os, "replace", side_effect=fail_second):
            with self.assertRaisesRegex(OSError, "simulated"):
                archive.publish(data)
        self.assertEqual(original.read_text(encoding="utf-8"), "old")
        self.assertFalse((self.root / "retrieval" / "MAP.md").exists())


if __name__ == "__main__":
    unittest.main()

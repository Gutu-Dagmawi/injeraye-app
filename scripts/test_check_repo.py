"""Each check in check_repo.py is watched failing once, on a small tree of its own."""

import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import check_repo  # noqa: E402


class CheckRepoTest(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def write(self, path: str, text: str) -> Path:
        file = self.root / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(text, encoding="utf-8")
        return Path(path)

    def test_refuses_a_confidential_document(self) -> None:
        files = [
            self.write("docs/spec.md", "| Classification | Internal and confidential |\n"),
            self.write("docs/why.md", "The specification is internal and confidential, so it lives elsewhere.\n"),
        ]
        self.assertEqual(len(check_repo.confidential(self.root, files)), 1)

    def test_refuses_a_business_document_by_name(self) -> None:
        files = [self.write("Platform Specification.md", "x\n")]
        self.assertEqual(len(check_repo.confidential(self.root, files)), 1)

    def test_finds_a_broken_link_and_passes_good_ones(self) -> None:
        self.write("docs/a.md", "x\n")
        files = [self.write("README.md", "[a](docs/a.md#top) [b](docs/b.md) [w](https://x.org) [h](#here)\n"
                            "```\n[c](not/checked.md)\n```\n")]
        problems = check_repo.broken_links(self.root, files)
        self.assertEqual(len(problems), 1)
        self.assertIn("docs/b.md", problems[0])

    def test_finds_a_stale_and_a_missing_translation(self) -> None:
        base = "injeraye-backend/src/main/resources/messages/emails"
        self.write(f"{base}/en.json", json.dumps({
            "a": {"message": "Hello", "description": "d"},
            "b": {"message": "Bye", "description": "d"},
            "c": {"message": "Now", "description": "d"},
        }))
        self.write(f"{base}/am.json", json.dumps({
            "a": {"message": "ሰላም", "source": check_repo.fingerprint("Hello")},
            "b": {"message": "ደህና", "source": check_repo.fingerprint("Goodbye")},
        }))
        problems = check_repo.catalogs(self.root)
        self.assertEqual(len(problems), 2)
        self.assertTrue(any("b translates an older" in p for p in problems))
        self.assertTrue(any("c is missing" in p for p in problems))


if __name__ == "__main__":
    unittest.main()

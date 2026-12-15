#!/usr/bin/env python3
"""The repository's own checks, run by ./dev verify and CI. Standard library only.

1. Nothing confidential: no file carries the business documents' markings. They live in a private repository.
2. Every relative link in a Markdown file points at a file that exists.
3. The backend's email catalogs: every English message has an Amharic one, and each Amharic message names the
   fingerprint of the English it translates, so a changed English message shows its translation is stale.
"""

from __future__ import annotations

import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIDENTIAL = re.compile(r"platform specification", re.IGNORECASE)
# How the business documents mark themselves: a "Classification" row or line that says internal and confidential.
MARKING = re.compile(r"classification\W+internal and confidential", re.IGNORECASE)
LINK = re.compile(r"\[[^\]]*\]\(([^)\s]+)\)")
EMAIL_CATALOGS = Path("injeraye-backend/src/main/resources/messages")
SKIP_CONFIDENTIAL = {Path("scripts/check_repo.py"), Path("scripts/test_check_repo.py")}


def tracked_files(root: Path) -> list[Path]:
    """Files git tracks or would add: committed, staged, and new but not ignored."""
    out = subprocess.run(
        ["git", "ls-files", "--cached", "--others", "--exclude-standard"],
        cwd=root, capture_output=True, text=True, check=True,
    ).stdout
    return sorted({Path(line) for line in out.splitlines() if line and (root / line).is_file()})


def confidential(root: Path, files: list[Path]) -> list[str]:
    problems = []
    for path in files:
        if path in SKIP_CONFIDENTIAL:
            continue
        if CONFIDENTIAL.search(path.name):
            problems.append(f"{path}: its name marks a business document, which belongs in the private repository")
            continue
        try:
            text = (root / path).read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue
        if MARKING.search(text):
            problems.append(f"{path}: classified internal and confidential, which belongs in the private repository")
    return problems


def broken_links(root: Path, files: list[Path]) -> list[str]:
    problems = []
    for path in files:
        if path.suffix != ".md":
            continue
        text = (root / path).read_text(encoding="utf-8")
        text = re.sub(r"```.*?```", "", text, flags=re.DOTALL)
        for target in LINK.findall(text):
            if re.match(r"^[a-z][a-z0-9+.-]*:", target) or target.startswith("#"):
                continue
            file_part = target.split("#", 1)[0]
            if file_part and not (root / path).parent.joinpath(file_part).resolve().exists():
                problems.append(f"{path}: the link to {target} points at nothing")
    return problems


def fingerprint(message: str) -> str:
    return hashlib.sha256(message.encode("utf-8")).hexdigest()[:8]


def catalogs(root: Path) -> list[str]:
    problems = []
    base = root / EMAIL_CATALOGS
    if not base.is_dir():
        return problems
    for bundle in sorted(p for p in base.iterdir() if p.is_dir()):
        english_file, amharic_file = bundle / "en.json", bundle / "am.json"
        name = bundle.relative_to(root)
        if not english_file.exists() or not amharic_file.exists():
            problems.append(f"{name}: needs both en.json and am.json")
            continue
        english = json.loads(english_file.read_text(encoding="utf-8"))
        amharic = json.loads(amharic_file.read_text(encoding="utf-8"))
        for key, entry in english.items():
            if not entry.get("description"):
                problems.append(f"{name}/en.json: {key} has no description for its translator")
            translation = amharic.get(key)
            if translation is None:
                problems.append(f"{name}/am.json: {key} is missing")
            elif translation.get("source") != fingerprint(entry["message"]):
                problems.append(f"{name}/am.json: {key} translates an older English message; translate it again")
        for key in amharic.keys() - english.keys():
            problems.append(f"{name}/am.json: {key} has no English message")
    return problems


def main() -> int:
    files = tracked_files(ROOT)
    problems = confidential(ROOT, files) + broken_links(ROOT, files) + catalogs(ROOT)
    for problem in problems:
        print(problem, file=sys.stderr)
    if problems:
        print(f"check_repo: {len(problems)} problem(s)", file=sys.stderr)
        return 1
    print(f"check_repo: {len(files)} files, no problem")
    return 0


if __name__ == "__main__":
    sys.exit(main())

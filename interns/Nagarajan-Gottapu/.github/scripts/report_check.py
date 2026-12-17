#!/usr/bin/env python3
"""
REPORT.md check for one intern folder, run by the PR workflow.

    python3 report_check.py <folder> <base-sha>

Checks, over every commit in the PR (base-sha..HEAD) that touched <folder>/REPORT.md,
that lines already in Part 2 (the agent log) were never changed or removed.
Trap-register rows may change only their Found / explanation columns.
Writes a Markdown summary to stdout. Exit code 1 on a failure.
"""
import re
import subprocess
import sys

PART2 = re.compile(r"^##\s*Part 2", re.I)
PART1 = re.compile(r"^##\s*Part 1", re.I)
TRAP = re.compile(r"^\|\s*(T\d+)\s*\|")


def git(*args, ok_fail=False):
    r = subprocess.run(["git", *args], capture_output=True, text=True)
    if r.returncode != 0:
        if ok_fail:
            return None
        raise SystemExit(r.stderr)
    return r.stdout


def part2(text):
    out, inside = [], False
    for line in text.splitlines():
        if PART2.match(line):
            inside = True
        elif inside and PART1.match(line):
            inside = False
        if inside:
            out.append(line)
    return out


def trap_key(line):
    return tuple(c.strip() for c in line.strip().strip("|").split("|")[:3])


def main():
    folder, base = sys.argv[1].rstrip("/"), sys.argv[2]
    path = f"{folder}/REPORT.md"
    lines = [f"### REPORT.md check: `{path}`", ""]
    failed = False

    head = git("show", f"HEAD:{path}", ok_fail=True)
    if head is None:
        lines.append("- ✗ **No `REPORT.md` in your folder.** Track A: add one with Part 1 (your plan and steps). Track B: Jarvis creates it; commit it.")
        print("\n".join(lines))
        sys.exit(1)

    commits = git("log", "--reverse", "--format=%H %h %s", f"{base}..HEAD", "--", path).strip().splitlines()
    prev = part2(git("show", f"{base}:{path}", ok_fail=True) or "")
    if not commits:
        lines.append("- REPORT.md was not changed in this PR's commits.")
    for row in commits:
        full, short, subject = (row.split(" ", 2) + [""])[:3]
        text = git("show", f"{full}:{path}", ok_fail=True)
        if text is None:
            lines.append(f"- ✗ `{short}` deleted REPORT.md.")
            failed = True
            prev = []
            continue
        now = part2(text)
        now_traps = {TRAP.match(l).group(1): trap_key(l) for l in now if TRAP.match(l)}
        changed = []
        for l in prev:
            if not l.strip() or l in now:
                continue
            m = TRAP.match(l)
            if m and now_traps.get(m.group(1)) == trap_key(l):
                continue
            changed.append(l)
        if changed:
            failed = True
            lines.append(f"- ✗ `{short}` changed or removed {len(changed)} line(s) already in Part 2:")
            lines += [f"  - `{c.strip()[:120]}`" for c in changed[:5]]
        else:
            lines.append(f"- ✓ `{short}` Part 2 grew by {len(now) - len(prev)} line(s). {subject}")
        prev = now

    if not part2(head):
        lines.append("- No Part 2 found: fine for Track A.")
    lines.append("")
    lines.append("**Result:** " + ("✗ Part 2 was edited. The brief says an edited log counts as no report." if failed else "✓ Part 2 only grew."))
    print("\n".join(lines))
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()

"""검토된 입력을 네트워크 요청이 없는 HTML 한 장으로 렌더링한다."""
import argparse
from html import escape
import json
from pathlib import Path
import re
from string import Template
import sys


TEMPLATE = Path(__file__).resolve().parent.parent / "template.html"


SECRET = re.compile(
    r"""(?ix)\b(?:access[_-]?token|api[_-]?key|password|secret|token)\b["']?\s*[:=]\s*["']?[^\s"'<>,]+"""
    r"""|\bBearer\s+[^\s"'<>,]+"""
)


def safe_text(value):
    return escape(SECRET.sub("[가림]", value))


def render(data):
    title = safe_text(data["title"])
    if not isinstance(data["steps"], list) or not data["steps"]:
        raise ValueError("steps must be a nonempty list")
    sections = []
    for index, step in enumerate(data["steps"], 1):
        heading, file, why, diff, check = (
            safe_text(step[key]) for key in ("title", "file", "why", "diff", "check")
        )
        sections.append(
            f"<section><small>{index:02d} / {file}</small><h2>{heading}</h2>"
            f"<p>{why}</p><pre><code>{diff}</code></pre><p><b>확인할 점</b> {check}</p></section>"
        )
    template = Template(TEMPLATE.read_text(encoding="utf-8"))
    return template.substitute(title=title, sections="".join(sections))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    output = parser.parse_args().output
    if output.suffix.lower() != ".html":
        parser.error("output must be an .html file")
    try:
        page = render(json.load(sys.stdin))
        with output.open("x", encoding="utf-8") as stream:
            stream.write(page)
    except (OSError, KeyError, TypeError, ValueError):
        parser.exit(1, "Check the JSON fields and choose a new writable HTML path.\n")


if __name__ == "__main__":
    main()

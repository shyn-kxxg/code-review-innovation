"""출력 전 HTML 이스케이프·토큰 가림·기존 파일 보존을 검증한다."""
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest


HERE = Path(__file__).resolve().parent
SCRIPT = HERE.parent / "scripts" / "render.py"


class RenderTest(unittest.TestCase):
    def test_untrusted_diff_and_existing_report(self):
        data = {"title": "리뷰", "steps": [dict.fromkeys(("title", "file", "why", "diff", "check"), "점검")]}
        canary = "FAKE_REVIEWER_TOKEN_7019"
        data["steps"][0]["diff"] = f'<script>console.log("fixture")</script>\ntoken={canary}'
        with TemporaryDirectory() as folder:
            path = Path(folder) / "review.html"
            args = [sys.executable, "-I", "-S", "-B", str(SCRIPT), str(path)]
            payload = json.dumps(data)
            subprocess.run(args, input=payload, text=True, check=True)
            first = path.read_text()
            self.assertIn("&lt;script&gt;", first)
            self.assertNotIn("<script>", first)
            self.assertIn("[가림]", first)
            self.assertNotIn(canary, first)
            self.assertIn("default-src 'none'", first)
            repeated = subprocess.run(args, input=payload, text=True, capture_output=True)
            self.assertNotEqual(0, repeated.returncode)
            self.assertEqual(first, path.read_text())


if __name__ == "__main__":
    unittest.main()

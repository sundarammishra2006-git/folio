import re
import unittest
from pathlib import Path

from fastapi.testclient import TestClient

from app import MAX_PDF_SIZE, app


class VercelDependencyTests(unittest.TestCase):
    def test_runtime_dependencies_are_declared_for_vercel(self):
        pyproject = (Path(__file__).parents[1] / "pyproject.toml").read_text(
            encoding="utf-8"
        )
        dependencies = pyproject.split("dependencies = [", 1)[1].split("]\n", 1)[0]
        declared = set()
        for item in re.findall(r'"([^"]+)"', dependencies):
            match = re.match(r"([A-Za-z0-9][A-Za-z0-9._-]*)", item)
            if match:
                declared.add(match.group(1).lower())

        self.assertTrue(
            {"fastapi", "openai", "pypdf", "python-multipart", "uvicorn"}
            .issubset(declared)
        )


class AnalyzeUploadTests(unittest.TestCase):
    def test_rejects_pdfs_above_vercel_upload_limit(self):
        pdf = b"%PDF-" + b"0" * (MAX_PDF_SIZE - 4 + 1)
        with TestClient(app) as client:
            response = client.post(
                "/api/analyze",
                files={"file": ("resume.pdf", pdf, "application/pdf")},
            )

        self.assertEqual(response.status_code, 413)
        self.assertEqual(response.json()["detail"], "PDF must be 4 MB or smaller.")


if __name__ == "__main__":
    unittest.main()

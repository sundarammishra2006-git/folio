import unittest

from fastapi.testclient import TestClient

from app import MAX_PDF_SIZE, app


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

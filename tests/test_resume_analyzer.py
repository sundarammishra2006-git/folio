import unittest

from resume_analyzer import analyze_resume, extract_sections


class ResumeAnalyzerTests(unittest.TestCase):
    def test_extracts_sections_and_preserves_section_content(self):
        sections = extract_sections(
            "SUMMARY\nA product engineer.\n\nEXPERIENCE\n"
            "• Built Python services for 30,000 users\nEDUCATION\nBSc Computer Science"
        )
        self.assertEqual(sections["Summary"], "A product engineer.")
        self.assertIn("Python services", sections["Experience"])
        self.assertEqual(sections["Education"], "BSc Computer Science")

    def test_score_uses_only_available_dimensions_without_target(self):
        result = analyze_resume(
            "SUMMARY\nEngineer\nEXPERIENCE\n- Worked on Python API for 3 teams\n"
            "EDUCATION\nBSc\nSKILLS\nPython\nme@example.com"
        )
        self.assertEqual(result["score_maximum"], 70)
        self.assertEqual(result["section_points"], 40)
        self.assertEqual(result["specificity_points"], 30)
        self.assertEqual(result["score"], 100)

    def test_target_role_alignment_is_separate_and_vague_bullets_are_flagged(self):
        result = analyze_resume(
            "EXPERIENCE\n- Responsible for Python services\n"
            "SKILLS\nPython, SQL",
            "Python SQL AWS",
        )
        self.assertEqual(result["matched_skills"], ["Python", "SQL"])
        self.assertEqual(result["alignment_points"], 20)
        self.assertTrue(result["vague_bullets"])
        self.assertEqual(result["score_maximum"], 100)


if __name__ == "__main__":
    unittest.main()

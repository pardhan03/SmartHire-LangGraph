import unittest
import sys
import os

# Add the parent directory of tests (backend) to the Python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.graph import app

class TestSmartHirePipeline(unittest.TestCase):
    """
    Integration tests to verify the LangGraph candidate screening pipeline
    by invoking the graph directly and asserting correct state updates.
    """

    def test_senior_no_skill_match(self):
        """
        Scenario: Candidate has 10 YOE but in JAVA (No Python).
        Expected path: categorize_experience -> assess_skillset -> route_application -> escalate_to_recruiter
        """
        print("\n[TEST] Running: Senior Experience, No Skill Match...")
        application = "I have 10 years of experience in software engineering with expertise in JAVA"
        result = app.invoke({"application": application})
        
        self.assertEqual(result["experience_level"].strip(), "Senior-level")
        self.assertEqual(result["skill_match"].strip(), "No Match")
        self.assertIn("senior-level", result["response"].lower())
        print(" -> SUCCESS: Correctly escalated to recruiter.")

    def test_mid_skill_match(self):
        """
        Scenario: Candidate has Python experience.
        Expected path: categorize_experience -> assess_skillset -> route_application -> schedule_hr_interview
        """
        print("\n[TEST] Running: Mid Experience, Skill Match (Python)...")
        application = "I have experience in software engineering with expertise in Python"
        result = app.invoke({"application": application})
        
        self.assertEqual(result["experience_level"].strip(), "Mid-level")
        self.assertEqual(result["skill_match"].strip(), "Match")
        self.assertIn("shortlisted", result["response"].lower())
        print(" -> SUCCESS: Correctly shortlisted for interview.")

    def test_entry_no_skill_match(self):
        """
        Scenario: Candidate has 1 YOE in JAVA (No Python).
        Expected path: categorize_experience -> assess_skillset -> route_application -> reject_application
        """
        print("\n[TEST] Running: Entry Experience, No Skill Match...")
        application = "I have 1 year of experience in software engineering with expertise in JAVA"
        result = app.invoke({"application": application})
        
        self.assertEqual(result["experience_level"].strip(), "Entry-level")
        self.assertEqual(result["skill_match"].strip(), "No Match")
        self.assertIn("rejected", result["response"].lower())
        print(" -> SUCCESS: Correctly rejected.")

if __name__ == "__main__":
    unittest.main()

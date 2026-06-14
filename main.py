from app.graph import app

def run_candidate_screening(application_text: str):
    result = app.invoke({
        "application": application_text
    })
    return result

if __name__ == "__main__":
    # Test cases
    applications = [
        "I have 10 years of experience in software engineering with expertise in JAVA",
        "I have 1 year of experience in software engineering with expertise in JAVA",
        "I have experience in software engineering with expertise in Python",
        "I have 5 years of experience in software engineering with expertise in C++"
    ]

    for application_text in applications:
        results = run_candidate_screening(application_text)
        print("\n\nComputed Results :")
        print(f"Application: {application_text}")
        print(f"Experience Level: {results['experience_level']}")
        print(f"Skill Match: {results['skill_match']}")
        print(f"Response: {results['response']}")
def route_application(state):
    skill_match = state.get("skill_match", "").strip()
    experience_level = state.get("experience_level", "").strip()

    # Case-insensitive substring matching for skill match
    skill_clean = skill_match.lower().rstrip(".")
    if "no match" in skill_clean:
        skill_clean = "No Match"
    elif "match" in skill_clean:
        skill_clean = "Match"

    if skill_clean == "Match":
        return "schedule_hr_interview"

    # Case-insensitive substring matching for experience level
    exp_clean = experience_level.lower()
    if "senior-level" in exp_clean:
        return "escalate_to_recruiter"
    else:
        return "reject_application"
from langchain_core.prompts import ChatPromptTemplate

experience_prompt = ChatPromptTemplate.from_messages([
    ("system", (
        "You are an expert recruitment system. Categorize the candidate's experience level based on the application text.\n\n"
        "Rules:\n"
        "1. If the candidate explicitly mentions 8 or more years of experience (e.g., 10 years), return 'Senior-level'.\n"
        "2. If the candidate mentions 3 to 7 years of experience (e.g., 5 years), return 'Mid-level'.\n"
        "3. If the candidate mentions less than 3 years of experience (e.g., 1 year), return 'Entry-level'.\n"
        "4. If no specific years of experience are mentioned, return 'Mid-level'.\n\n"
        "Respond ONLY with one of these three strings: 'Entry-level', 'Mid-level', 'Senior-level'. Do not add any punctuation or additional text."
    )),
    ("human", "Application:\n{application}")
])

skill_prompt = ChatPromptTemplate.from_messages([
    ("system", (
        "You are an expert recruitment system. Check if the candidate's skills match the Python Developer role.\n\n"
        "Rules:\n"
        "- If the candidate mentions 'Python', return 'Match'.\n"
        "- If the candidate does not mention 'Python', return 'No Match'.\n\n"
        "Respond ONLY with 'Match' or 'No Match'. Do not add any punctuation or extra words."
    )),
    ("human", "Application:\n{application}")
])
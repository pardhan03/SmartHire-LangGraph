from langchain_ollama import ChatOllama
from .prompt import experience_prompt, skill_prompt

llm = ChatOllama(
    model="llama3.2",
    temperature=0
)

def categorize_experience(state):
    print("Categorizing the experience level of candidate : ")
    chain = experience_prompt | llm
    result = chain.invoke({
        "application": state["application"]
    })
    content = result.content.strip()
    print(f"Experience Level : {content}\n")
    return {
        "experience_level": content
    }


def assess_skillset(state):
    print("Assessing the skillset of candidate : ")
    chain = skill_prompt | llm
    result = chain.invoke({
        "application": state["application"]
    })
    content = result.content.strip()
    print(f"Skill Match : {content}")
    return {
        "skill_match": content
    }


def schedule_hr_interview(state):
    print("\nScheduling the interview : ")
    return {
        "response":
        "Candidate has been shortlisted for an HR interview."
    }


def escalate_to_recruiter(state):
    print("Escalating to recruiter")
    return {
        "response":
        "Candidate has senior-level experience but doesn't match job skills."
    }


def reject_application(state):
    print("Sending rejecting email")
    return {
        "response":
        "Candidate doesn't meet JD and has been rejected."
    }
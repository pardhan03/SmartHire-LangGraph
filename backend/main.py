import sys
# pyrefly: ignore [missing-import]
from fastapi import FastAPI, HTTPException
# pyrefly: ignore [missing-import]
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from app.graph import app

# Initialize FastAPI app
api_app = FastAPI(
    title="SmartHire LangGraph API",
    description="Backend API for Candidate Screening using LangGraph",
    version="1.0.0"
)

# Enable CORS for frontend integration
api_app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust this in production to match your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ScreeningRequest(BaseModel):
    application: str

class ScreeningResponse(BaseModel):
    experience_level: str
    skill_match: str
    response: str

def run_candidate_screening(application_text: str):
    result = app.invoke({
        "application": application_text
    })
    return result

@api_app.post("/api/screen", response_model=ScreeningResponse)
async def screen_candidate(req: ScreeningRequest):
    try:
        results = run_candidate_screening(req.application)
        return {
            "experience_level": results.get("experience_level", "Unknown"),
            "skill_match": results.get("skill_match", "Unknown"),
            "response": results.get("response", "No response generated")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    # If run with --test flag, execute the CLI test cases
    if len(sys.argv) > 1 and sys.argv[1] == "--test":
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
    else:
        # Start uvicorn server by default
        import uvicorn
        print("Starting SmartHire API server on http://localhost:8000")
        uvicorn.run("main:api_app", host="0.0.0.0", port=8000, reload=True)
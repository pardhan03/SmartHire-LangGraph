from langgraph.graph import StateGraph, START, END

from .state import State
from .node import *
from .routes import route_application

workflow = StateGraph(State)

workflow.add_node(
    "categorize_experience",
    categorize_experience
)

workflow.add_node(
    "assess_skillset",
    assess_skillset
)

workflow.add_node(
    "schedule_hr_interview",
    schedule_hr_interview
)

workflow.add_node(
    "escalate_to_recruiter",
    escalate_to_recruiter
)

workflow.add_node(
    "reject_application",
    reject_application
)

workflow.add_edge(
    START,
    "categorize_experience"
)

workflow.add_edge(
    "categorize_experience",
    "assess_skillset"
)

workflow.add_conditional_edges(
    "assess_skillset",
    route_application
)

workflow.add_edge(
    "schedule_hr_interview",
    END
)

workflow.add_edge(
    "escalate_to_recruiter",
    END
)

workflow.add_edge(
    "reject_application",
    END
)

app = workflow.compile()
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import Literal

app = FastAPI(title="ClientSphere Sales Intelligence", version="1.0")

class Opportunity(BaseModel):
    stage: Literal["lead", "qualified", "proposal", "negotiation", "won", "lost"]
    value: float = Field(ge=0)
    age_days: int = Field(ge=0, default=0)

class AnalyticsRequest(BaseModel):
    opportunities: list[Opportunity]
    period_days: int = Field(default=30, ge=1, le=365)

class LeadInput(BaseModel):
    name: str
    email: str
    company: str | None = None
    message: str | None = None

STAGE_WEIGHTS = {"lead": 0.10, "qualified": 0.25, "proposal": 0.50, "negotiation": 0.75, "won": 1.0, "lost": 0.0}

@app.get("/health")
def health():
    return {"status": "ok", "service": "intelligence"}

@app.post("/v1/import/validate")
def validate_leads(leads: list[LeadInput]):
    if len(leads) > 1000:
        raise HTTPException(status_code=422, detail="Maximum 1000 leads per request")
    report = []
    for index, lead in enumerate(leads, start=1):
        issues = []
        if len(lead.name.strip()) < 2:
            issues.append("name is required")
        if "@" not in lead.email:
            issues.append("invalid email")
        report.append({"row": index, "status": "invalid" if issues else "valid", "issues": issues})
    return {"valid": sum(r["status"] == "valid" for r in report), "invalid": sum(r["status"] == "invalid" for r in report), "report": report}

@app.post("/v1/analytics/forecast")
def forecast(payload: AnalyticsRequest):
    if not payload.opportunities:
        return {"weighted_pipeline": 0.0, "closed_won": 0.0, "conversion_rate": 0.0, "assumptions": ["No opportunities supplied"]}
    weighted = sum(op.value * STAGE_WEIGHTS[op.stage] for op in payload.opportunities)
    won = sum(op.value for op in payload.opportunities if op.stage == "won")
    decided = sum(op.stage in {"won", "lost"} for op in payload.opportunities)
    conversion = sum(op.stage == "won" for op in payload.opportunities) / decided if decided else 0.0
    return {
        "weighted_pipeline": round(weighted, 2),
        "closed_won": round(won, 2),
        "conversion_rate": round(conversion, 4),
        "assumptions": ["Stage weights: 10%, 25%, 50%, 75%, 100%", "Lost opportunities are excluded from weighted pipeline"],
    }

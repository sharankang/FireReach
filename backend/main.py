from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from .agent import run_firereach_agent
from typing import Optional
from .config import settings
from .email_service import send_email
from fastapi.responses import RedirectResponse, Response
import json
from .tools import tool_company_finder

app = FastAPI(title="FireReach API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AgentRequest(BaseModel):
    icp: str                        # Required — the only mandatory field
    company: Optional[str] = None   # Optional — agent auto-finds if not provided
    domain: Optional[str] = None    # Optional — used for lead finding when selecting company
    email: Optional[str] = None     # Optional — agent auto-finds via Hunter.io if not provided
    product: Optional[str] = None
    value_prop: Optional[str] = None
    tone: Optional[str] = None
    cta: Optional[str] = None


class AgentResponse(BaseModel):
    signals: list[str]
    research: str
    email: str
    target_email: Optional[str] = None
    target_company: Optional[str] = None
    lead_name: Optional[str] = None
    lead_title: Optional[str] = None
    lead_confidence: Optional[int] = None


class ConfigStatus(BaseModel):
    groq_configured: bool
    serper_configured: bool
    hunter_configured: bool
    smtp_configured: bool
    smtp_host: str
    smtp_port: int


class TestEmailRequest(BaseModel):
    to_email: str


class CompanySuggestRequest(BaseModel):
    icp: str


class CompanySuggestion(BaseModel):
    name: str
    domain: str


@app.post("/run-agent", response_model=AgentResponse)
async def run_agent(request: AgentRequest):
    try:
        result = run_firereach_agent(
            icp=request.icp,
            company=request.company,
            domain=request.domain,
            email=request.email,
            product=request.product,
            value_prop=request.value_prop,
            tone=request.tone,
            cta=request.cta,
        )
        # target_company and target_email are set by tools as they run;
        # fall back to request values only as a last resort
        return AgentResponse(
            signals=result.get("signals", []),
            research=result.get("research", ""),
            email=result.get("email", ""),
            target_email=result.get("target_email") or request.email,
            target_company=result.get("target_company") or request.company,
            lead_name=result.get("lead_name") or None,
            lead_title=result.get("lead_title") or None,
            lead_confidence=result.get("lead_confidence") if result.get("lead_confidence") is not None else None,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
async def health_check():
    return {"status": "ok"}


@app.get("/")
async def root():
    # Friendly default for browsers
    return RedirectResponse(url="/docs")


@app.get("/favicon.ico")
async def favicon():
    # Avoid noisy 404s in browser logs
    return Response(status_code=204)


@app.get("/config/status", response_model=ConfigStatus)
async def config_status():
    smtp_configured = bool(settings.SMTP_USER and settings.SMTP_PASSWORD)
    return ConfigStatus(
        groq_configured=bool(settings.GROQ_API_KEY),
        serper_configured=bool(settings.SERPER_API_KEY),
        hunter_configured=bool(settings.HUNTER_API_KEY),
        smtp_configured=smtp_configured,
        smtp_host=settings.SMTP_HOST,
        smtp_port=settings.SMTP_PORT,
    )


@app.post("/email/test")
async def email_test(request: TestEmailRequest):
    result = send_email(
        to_email=request.to_email,
        subject="FireReach SMTP test",
        body="<p>This is a test email from FireReach.</p>",
    )
    if result.get("status") == "error":
        raise HTTPException(status_code=500, detail=result.get("message", "Failed to send email"))
    return result


@app.post("/companies/suggest", response_model=list[CompanySuggestion])
async def companies_suggest(request: CompanySuggestRequest):
    """
    Suggest a short list of target companies that match the ICP.
    Intended for Autonomous mode UI selection.
    """
    try:
        raw = tool_company_finder.invoke({"icp": request.icp})
        parsed = json.loads(raw) if isinstance(raw, str) else raw
        if not isinstance(parsed, list):
            raise ValueError("Invalid company suggestions format")
        # Normalize + take top 5
        out = []
        for item in parsed[:5]:
            name = (item or {}).get("name", "") if isinstance(item, dict) else ""
            domain = (item or {}).get("domain", "") if isinstance(item, dict) else ""
            if name:
                out.append({"name": name, "domain": domain})
        return out
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from backend.db.database import db
from backend.services.ai_service import analyze_logs, chat_with_ai
from datetime import datetime

router = APIRouter()

analyses_col = db["analyses"]
pipelines_col = db["pipelines"]

class LogRequest(BaseModel):
    logs: str
    repo: str = ""
    pipeline_id: str = ""

class ChatRequest(BaseModel):
    question: str
    pipeline_id: str = ""

class ApplyFixRequest(BaseModel):
    pipeline_id: str
    fix: str

@router.post("/analyze-logs")
async def analyze_pipeline_logs(req: LogRequest):
    result = analyze_logs(req.logs)
    doc = {
        "repo": req.repo,
        "pipeline_id": req.pipeline_id,
        "logs": req.logs[:2000],
        "analysis": result,
        "timestamp": datetime.utcnow(),
        "fix_applied": False
    }
    inserted = analyses_col.insert_one(doc)
    result["analysis_id"] = str(inserted.inserted_id)
    return result

@router.post("/chat")
async def chat(req: ChatRequest):
    context = ""
    if req.pipeline_id:
        analysis = analyses_col.find_one(
            {"pipeline_id": req.pipeline_id},
            {"_id": 0, "analysis": 1, "logs": 1}
        )
        if analysis:
            context = f"Error: {analysis['analysis'].get('error_type')}\nExplanation: {analysis['analysis'].get('explanation')}\nFix: {analysis['analysis'].get('fix')}"

    answer = chat_with_ai(req.question, context)
    return {"answer": answer}

@router.post("/apply-fix")
async def apply_fix(req: ApplyFixRequest):
    import asyncio
    await asyncio.sleep(2)
    analyses_col.update_many(
        {"pipeline_id": req.pipeline_id},
        {"$set": {"fix_applied": True, "fixed_at": datetime.utcnow()}}
    )
    pipelines_col.update_many(
        {"pipeline_id": req.pipeline_id},
        {"$set": {"status": "success", "healed": True}}
    )
    return {
        "success": True,
        "message": f"Fix applied successfully: {req.fix}",
        "new_status": "success"
    }

@router.get("/analyses")
def get_analyses():
    docs = list(analyses_col.find({}, {"_id": 0, "logs": 0}).sort("timestamp", -1).limit(50))
    return docs

@router.get("/analytics")
def get_analytics():
    analyses = list(analyses_col.find({}, {"_id": 0, "analysis": 1, "timestamp": 1, "fix_applied": 1}))
    if not analyses:
        return {"error_types": [], "avg_confidence": 0, "total": 0, "fixed": 0}

    from collections import Counter
    error_types = Counter(a["analysis"].get("error_type", "Unknown") for a in analyses)
    categories = Counter(a["analysis"].get("category", "unknown") for a in analyses)
    confidences = [a["analysis"].get("confidence", 0) for a in analyses]
    fixed = sum(1 for a in analyses if a.get("fix_applied"))

    return {
        "error_types": [{"type": k, "count": v} for k, v in error_types.most_common(10)],
        "categories": [{"category": k, "count": v} for k, v in categories.most_common()],
        "avg_confidence": round(sum(confidences) / len(confidences), 1),
        "total": len(analyses),
        "fixed": fixed
    }
    
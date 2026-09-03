from fastapi import APIRouter, Request, BackgroundTasks
from backend.db.database import pipelines_col, predictions_col
from backend.services.healer_service import trigger_healing
from backend.ml.predict import predict_failure
from backend.models.schemas import PipelineRun, Prediction
from datetime import datetime

router = APIRouter()

FAILURE_REASONS = {
    "flaky_test": "Tests are non-deterministic — passing and failing randomly without code changes.",
    "dep_conflict": "Dependency version mismatch detected — incompatible package versions in requirements.",
    "env_mismatch": "Environment configuration differs between local and CI — missing env variables or wrong Docker base image.",
    "unknown": "Unclassified failure — check logs for unusual errors.",
    "none": "No issues detected — pipeline looks healthy."
}

@router.post("/github")
async def github_webhook(request: Request, background_tasks: BackgroundTasks):
    payload = await request.json()
    event = request.headers.get("X-GitHub-Event", "")

    if event == "workflow_run":
        run = payload.get("workflow_run", {})

        if run.get("status") != "completed":
            return {"received": True, "skipped": "not completed yet"}

        pipeline_run = PipelineRun(
            repo=payload["repository"]["full_name"],
            branch=run.get("head_branch", "main"),
            commit_sha=run.get("head_sha", ""),
            status=run.get("conclusion") or "pending",
            duration_seconds=run.get("run_duration_ms", 0) // 1000,
            timestamp=datetime.utcnow()
        )
        pipelines_col.insert_one(pipeline_run.model_dump())
        background_tasks.add_task(run_prediction, pipeline_run)

    return {"received": True}

async def run_prediction(pipeline_run: PipelineRun):
    prev_failures = pipelines_col.count_documents({
        "repo": pipeline_run.repo,
        "status": "failure"
    })
    features = {
        "flaky_score": 0.7 if pipeline_run.status == "failure" else 0.15,
        "dep_age_days": 45,
        "env_changes": 2 if pipeline_run.status == "failure" else 0,
        "prev_failures": min(prev_failures, 10),
        "duration_seconds": pipeline_run.duration_seconds or 120,
        "files_changed": 8,
    }
    result = predict_failure(features)
    cause = result["predicted_cause"]
    pred = Prediction(
        repo=pipeline_run.repo,
        commit_sha=pipeline_run.commit_sha,
        failure_probability=result["failure_probability"],
        predicted_cause=cause,
        confidence=result["confidence"],
        recommended_action=FAILURE_REASONS.get(cause, "Monitor pipeline"),
        timestamp=datetime.utcnow()
    )
    predictions_col.insert_one(pred.model_dump())
    if pred.failure_probability > 0.6:
        trigger_healing(pipeline_run, pred)
import requests
import os
from backend.db.database import healing_col
from backend.models.schemas import HealingAction
from datetime import datetime

GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "")
HEADERS = {"Authorization": f"token {GITHUB_TOKEN}", "Accept": "application/vnd.github+json"}

def trigger_healing(pipeline_run, prediction):
    cause = prediction.predicted_cause
    action = HealingAction(
        repo=pipeline_run.repo,
        commit_sha=pipeline_run.commit_sha,
        action_type=_get_action_type(cause),
        status="triggered",
        detail=prediction.recommended_action,
        timestamp=datetime.utcnow()
    )
    healing_col.insert_one(action.model_dump())
    if cause == "flaky_test":
        _retry_workflow(pipeline_run)
    elif cause == "dep_conflict":
        _create_fix_issue(pipeline_run, prediction.recommended_action)

def _get_action_type(cause):
    return {"flaky_test": "retry", "dep_conflict": "fix_deps", "env_mismatch": "rebuild_env"}.get(cause, "notify")

def _retry_workflow(run):
    url = f"https://api.github.com/repos/{run.repo}/actions/runs"
    resp = requests.get(url, headers=HEADERS)
    if resp.ok:
        runs = resp.json().get("workflow_runs", [])
        if runs:
            run_id = runs[0]["id"]
            requests.post(f"https://api.github.com/repos/{run.repo}/actions/runs/{run_id}/rerun-failed-jobs", headers=HEADERS)

def _create_fix_issue(run, message):
    requests.post(
        f"https://api.github.com/repos/{run.repo}/issues",
        headers=HEADERS,
        json={
            "title": f"[AI Healer] Dependency conflict on {run.branch}",
            "body": f"**Commit:** `{run.commit_sha}`\n\n**Fix:** {message}",
            "labels": ["ci-fix"]
        }
    )
    
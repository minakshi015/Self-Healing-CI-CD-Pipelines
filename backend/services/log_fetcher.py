import os
import requests
import zipfile
import io

GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "")
HEADERS = {
    "Authorization": f"token {GITHUB_TOKEN}",
    "Accept": "application/vnd.github+json"
}

async def fetch_pipeline_logs(repo: str, run_id: str) -> str:
    """Fetch logs from GitHub Actions API"""
    try:
        # Get list of jobs for this run
        jobs_url = f"https://api.github.com/repos/{repo}/actions/runs/{run_id}/jobs"
        jobs_resp = requests.get(jobs_url, headers=HEADERS, timeout=30)

        if not jobs_resp.ok:
            return f"Could not fetch jobs: {jobs_resp.status_code}"

        jobs = jobs_resp.json().get("jobs", [])
        all_logs = []

        for job in jobs:
            job_id = job["id"]
            job_name = job["name"]
            job_conclusion = job.get("conclusion", "")

            # Fetch logs for each job
            log_url = f"https://api.github.com/repos/{repo}/actions/jobs/{job_id}/logs"
            log_resp = requests.get(log_url, headers=HEADERS, timeout=30, allow_redirects=True)

            if log_resp.ok:
                log_text = log_resp.text[:10000]
                all_logs.append(f"=== JOB: {job_name} [{job_conclusion}] ===\n{log_text}")
            else:
                # Try steps info from job data
                steps_info = []
                for step in job.get("steps", []):
                    if step.get("conclusion") == "failure":
                        steps_info.append(f"FAILED STEP: {step['name']}")
                if steps_info:
                    all_logs.append(f"=== JOB: {job_name} ===\n" + "\n".join(steps_info))

        return "\n\n".join(all_logs) if all_logs else "No logs available"

    except Exception as e:
        return f"Log fetch error: {str(e)}"

def get_workflow_runs(repo: str, limit: int = 20) -> list:
    """Get recent workflow runs for a repo"""
    try:
        url = f"https://api.github.com/repos/{repo}/actions/runs?per_page={limit}"
        resp = requests.get(url, headers=HEADERS, timeout=15)
        if resp.ok:
            return resp.json().get("workflow_runs", [])
        return []
    except Exception:
        return []

def rerun_failed_jobs(repo: str, run_id: str) -> bool:
    """Trigger rerun of failed jobs"""
    try:
        url = f"https://api.github.com/repos/{repo}/actions/runs/{run_id}/rerun-failed-jobs"
        resp = requests.post(url, headers=HEADERS, timeout=15)
        return resp.status_code == 201
    except Exception:
        return False
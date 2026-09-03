from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.routes import webhook, pipelines, predict, analyze, auth, ws_runner

app = FastAPI(title="AutoHeal CI/CD")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(webhook.router, prefix="/webhook", tags=["Webhook"])
app.include_router(pipelines.router, tags=["Pipelines"])
app.include_router(predict.router, prefix="/predict", tags=["AI Predict"])
app.include_router(analyze.router, tags=["AI Analysis"])
app.include_router(auth.router, tags=["Auth"])
app.include_router(ws_runner.router, tags=["WebSocket"])

@app.get("/")
def root():
    return {"status": "AutoHeal CI/CD is running"}

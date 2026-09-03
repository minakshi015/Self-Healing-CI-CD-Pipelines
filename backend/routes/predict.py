from fastapi import APIRouter
from backend.ml.predict import predict_failure

router = APIRouter()

@router.post("/test")
def test_prediction(data: dict):
    return predict_failure(data)
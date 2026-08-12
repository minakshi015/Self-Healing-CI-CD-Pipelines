from fastapi import APIRouter
from ml.predict import predict_failure

router = APIRouter()

@router.post("/test")
def test_prediction(data: dict):
    return predict_failure(data)
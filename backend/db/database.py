from pymongo import MongoClient
import os

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
client = MongoClient(MONGO_URL)
db = client["cicd_healer"]

pipelines_col = db["pipelines"]
predictions_col = db["predictions"]
healing_col = db["healing_actions"]
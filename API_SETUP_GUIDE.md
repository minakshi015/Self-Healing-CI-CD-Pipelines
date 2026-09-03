# API Setup & Integration Guide

## ✓ Configuration Status

### Environment Variables Configured
- ✅ **GEMINI_API_KEY** - Google Generative AI (Configured)
- ✅ **GITHUB_CLIENT_ID** - GitHub OAuth (Configured)
- ✅ **GITHUB_CLIENT_SECRET** - GitHub OAuth (Configured)
- ✅ **MONGO_URL** - MongoDB Connection (Configured)
- ✅ **GOOGLE_CLIENT_ID** - Google OAuth (Configured)
- ✅ **GOOGLE_CLIENT_SECRET** - Google OAuth (Configured)

## Backend API Endpoints

### Pipeline Management
- `GET /pipelines` - Get all pipeline runs
- `POST /run-pipeline` - Start a new pipeline run
- `GET /pipelines/predictions` - Get failure predictions
- `GET /pipelines/healing` - Get healing actions
- `GET /pipelines/stats` - Get pipeline statistics

### AI Analysis & Chat
- `POST /analyze-logs` - Analyze CI/CD logs with Gemini AI
- `POST /chat` - Chat about pipeline issues
- `POST /apply-fix` - Apply AI-suggested fixes
- `GET /analyses` - Get analysis history
- `GET /analytics` - Get analytics data

### Authentication
- `POST /auth/login` - Email/password login
- `GET /auth/github/login` - GitHub OAuth login
- `GET /auth/github/callback` - GitHub OAuth callback
- `GET /user/profile` - Get current user profile
- `GET /repos` - Get user's repositories

### Predictions
- `POST /predict/test` - Test ML predictions

### Webhooks
- `POST /webhook/github` - GitHub webhook receiver

## Frontend API Client Configuration

**Location:** `frontend/src/services/api.js`

Current Configuration:
```javascript
const LOCALHOST = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
export const API_BASE = LOCALHOST ? 'http://localhost:8000' : 'http://backend:8000'
export const WS_BASE = LOCALHOST ? 'ws://localhost:8000' : 'ws://backend:8000'
```

This automatically detects if running locally or in Docker and uses the appropriate backend URL.

## How to Start the Application

### Option 1: Using Docker Compose (Recommended)
```bash
# Start all services (MongoDB, Backend, Frontend)
docker-compose up -d

# Backend will be at http://localhost:8000
# Frontend will be at http://localhost:5173
```

### Option 2: Local Development

#### Terminal 1 - MongoDB
```bash
# Using Docker
docker run -d --name mongodb -p 27017:27017 mongo:7

# Or using local mongod
mongod
```

#### Terminal 2 - Backend
```bash
cd backend
pip install -r requirements-core.txt
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

#### Terminal 3 - Frontend
```bash
cd frontend
npm install
npm run dev
```

## Testing the API

### 1. Run the Integration Test
```bash
python test_api_integration.py
```

### 2. Test Individual Endpoints

#### Get Pipeline Status
```bash
curl http://localhost:8000/pipelines
```

#### Run a Pipeline
```bash
curl -X POST http://localhost:8000/run-pipeline \
  -H "Content-Type: application/json" \
  -d '{"repo": "test-repo", "branch": "main", "simulate_failure": "none"}'
```

#### Analyze Logs with Gemini
```bash
curl -X POST http://localhost:8000/analyze-logs \
  -H "Content-Type: application/json" \
  -d '{"logs": "ERROR: Failed to install dependencies", "repo": "test-repo"}'
```

#### Get Pipeline Statistics
```bash
curl http://localhost:8000/pipelines/stats
```

## Gemini API Integration

The backend uses Google Gemini API for intelligent log analysis and fixing:

### Features
- Real-time CI/CD log analysis
- Error categorization (dependency, code, environment, network, auth, config, test)
- Automatic fix suggestions
- Confidence scoring
- Severity assessment

### API Key Setup
1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key
3. Add to `.env` file:
   ```
   GEMINI_API_KEY=your_key_here
   ```

### Example Analysis Response
```json
{
  "error_type": "ModuleNotFoundError",
  "explanation": "Python dependency 'pandas' is not installed",
  "fix": "Add 'pandas' to requirements.txt and run 'pip install -r requirements.txt'",
  "confidence": 0.95,
  "severity": "high",
  "category": "dependency"
}
```

## Troubleshooting

### Backend not connecting to MongoDB
```bash
# Verify MongoDB is running
mongosh

# Check .env MONGO_URL
echo $MONGO_URL  # Should be mongodb://localhost:27017
```

### Gemini API not responding
```bash
# Verify API key is set
echo $GEMINI_API_KEY

# Test with curl
curl "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{"contents":[{"parts":[{"text":"Hello"}]}]}'
```

### Frontend can't reach backend
- Verify backend is running on port 8000
- Check browser console for CORS errors
- Ensure `API_BASE` in `frontend/src/services/api.js` is correct

## Next Steps

1. ✅ Verify all dependencies are installed
2. ✅ Confirm MongoDB is running
3. ✅ Test Gemini API key works
4. ✅ Start backend: `python -m uvicorn main:app --reload`
5. ✅ Start frontend: `npm run dev`
6. ✅ Run integration tests: `python test_api_integration.py`
7. ✅ Access frontend at http://localhost:5173

## API Response Format

All endpoints return JSON with consistent structure:

### Success Response
```json
{
  "status": "success",
  "data": {...},
  "message": "Operation completed"
}
```

### Error Response
```json
{
  "status": "error",
  "error_code": "RESOURCE_NOT_FOUND",
  "message": "The requested resource was not found"
}
```

## Database Collections (MongoDB)

The application uses these collections:
- `pipelines` - CI/CD pipeline runs
- `predictions` - Failure predictions
- `analyses` - Log analysis results
- `healing_actions` - AI-suggested fixes
- `users` - User accounts

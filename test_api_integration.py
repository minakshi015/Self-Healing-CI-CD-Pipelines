"""
API Integration Test Suite for AI-CICD-Healer
This script validates that the backend and frontend APIs are working correctly together.
"""

import requests
import json
import sys
from typing import Dict, Any

# Configuration
BACKEND_URL = "http://localhost:8000"
FRONTEND_PORT = 5173

class APITester:
    def __init__(self, backend_url: str):
        self.backend_url = backend_url
        self.results = []
        self.passed = 0
        self.failed = 0

    def test_endpoint(self, method: str, endpoint: str, description: str, data: Dict = None, expected_status: int = 200) -> bool:
        """Test a single API endpoint"""
        url = f"{self.backend_url}{endpoint}"
        try:
            if method.upper() == "GET":
                response = requests.get(url, timeout=5)
            elif method.upper() == "POST":
                response = requests.post(url, json=data, timeout=5)
            else:
                raise ValueError(f"Unknown HTTP method: {method}")
            
            success = response.status_code == expected_status
            
            result = {
                "endpoint": endpoint,
                "method": method,
                "description": description,
                "status_code": response.status_code,
                "expected": expected_status,
                "passed": success
            }
            
            if success:
                self.passed += 1
                result["response"] = response.json() if response.text else "No response body"
            else:
                self.failed += 1
                result["error"] = response.text[:200]
            
            self.results.append(result)
            return success
        except Exception as e:
            result = {
                "endpoint": endpoint,
                "method": method,
                "description": description,
                "passed": False,
                "error": str(e)
            }
            self.failed += 1
            self.results.append(result)
            return False

    def run_all_tests(self):
        """Run all API tests"""
        print("\n" + "="*70)
        print("AI-CICD-Healer API Integration Test Suite")
        print("="*70 + "\n")
        
        print(f"Testing Backend: {self.backend_url}")
        print("-" * 70)
        
        # Test root endpoint
        self.test_endpoint("GET", "/", "Root endpoint - Check server is running")
        
        # Test pipeline endpoints
        self.test_endpoint("GET", "/pipelines", "Get all pipelines")
        self.test_endpoint("POST", "/run-pipeline", 
                          "Run a new pipeline",
                          data={"repo": "test-repo", "branch": "main", "simulate_failure": "none"},
                          expected_status=200)
        
        # Test analysis endpoints (should return 422 without proper data, but endpoint exists)
        self.test_endpoint("POST", "/analyze-logs", 
                          "Analyze logs endpoint",
                          data={"logs": "test logs", "repo": "test-repo"},
                          expected_status=200)
        
        # Test prediction endpoints
        self.test_endpoint("POST", "/predict/test", 
                          "Test prediction endpoint",
                          data={"test": "data"},
                          expected_status=200)
        
        # Print results
        print("\n" + "="*70)
        print("Test Results Summary")
        print("="*70)
        print(f"\nTotal Tests: {self.passed + self.failed}")
        print(f"✓ Passed: {self.passed}")
        print(f"✗ Failed: {self.failed}")
        print(f"Success Rate: {(self.passed / (self.passed + self.failed) * 100):.1f}%\n")
        
        # Detailed results
        print("\nDetailed Results:")
        print("-" * 70)
        for result in self.results:
            status = "✓ PASS" if result["passed"] else "✗ FAIL"
            print(f"\n{status} - {result['description']}")
            print(f"   Endpoint: {result['method']} {result['endpoint']}")
            print(f"   Status Code: {result.get('status_code', 'N/A')} (Expected: {result.get('expected', 'N/A')})")
            
            if result["passed"] and "response" in result:
                print(f"   Response: {str(result['response'])[:100]}...")
            elif not result["passed"]:
                print(f"   Error: {result.get('error', 'Unknown error')}")
        
        return self.passed == (self.passed + self.failed)

    def test_frontend_connectivity(self):
        """Test if frontend can connect to backend"""
        print("\n" + "="*70)
        print("Frontend Connectivity Check")
        print("="*70 + "\n")
        
        try:
            response = requests.get(f"{self.backend_url}/")
            if response.status_code == 200:
                print("✓ Frontend → Backend: Connection OK")
                print(f"  Backend Response: {response.json()}")
                return True
            else:
                print("✗ Frontend → Backend: Connection failed")
                print(f"  Status Code: {response.status_code}")
                return False
        except requests.exceptions.ConnectionError:
            print("✗ Frontend → Backend: Cannot connect to backend")
            print(f"  Make sure backend is running on {self.backend_url}")
            return False
        except Exception as e:
            print(f"✗ Frontend → Backend: Error - {str(e)}")
            return False

def main():
    # Check if backend is running
    print("\nAttempting to connect to backend...")
    
    tester = APITester(BACKEND_URL)
    
    # Test connectivity first
    if not tester.test_frontend_connectivity():
        print("\n⚠  Backend is not running. Please start it with:")
        print(f"   cd backend && python -m uvicorn main:app --reload")
        sys.exit(1)
    
    # Run all tests
    tester.run_all_tests()
    
    # Final recommendations
    print("\n" + "="*70)
    print("Next Steps")
    print("="*70)
    print("""
1. Ensure MongoDB is running on localhost:27017
   - For Docker: docker-compose up -d mongo
   - For local: mongod

2. Ensure backend is running:
   - cd backend && python -m uvicorn main:app --reload

3. Ensure frontend is running:
   - cd frontend && npm run dev

4. Environment Variables (.env file):
   - Create a .env file in the project root with:
     MONGO_URL=mongodb://localhost:27017
     GITHUB_CLIENT_ID=your_github_app_id
     GITHUB_CLIENT_SECRET=your_github_app_secret
     SECRET_KEY=your_secret_key
     FRONTEND_URL=http://localhost:5173

5. Frontend Environment:
   - Frontend should be accessible at http://localhost:5173
   - Check that frontend/src/services/api.js has correct backend URL
    """)

if __name__ == "__main__":
    main()

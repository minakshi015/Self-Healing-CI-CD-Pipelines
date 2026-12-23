# SHIELD — Self-Healing CI/CD Pipeline

**An intelligent automation platform for CI/CD failure detection, analysis, automated recovery, and pipeline monitoring.**

## 1. Project Overview

SHIELD (Self-Healing CI/CD Pipeline) is an intelligent DevOps automation platform designed to identify, analyze, and respond to failures occurring during software build, testing, and deployment workflows.

In traditional CI/CD environments, developers often need to manually inspect lengthy pipeline logs, identify the root cause of failures, and perform corrective actions. SHIELD aims to reduce this manual effort through automated failure detection, NLP-based log analysis, intelligent decision-making, and predefined recovery workflows.

The platform integrates GitHub Actions with backend services through webhooks and REST APIs. It analyzes pipeline failures, determines suitable recovery actions, stores execution results, and provides insights into pipeline performance.

**Main Objective:** Improve pipeline reliability, reduce repetitive troubleshooting, and make software delivery more efficient.

**Core Workflow:**

`Detect → Analyze → Classify → Decide → Recover → Validate`

## 2. Problem Statement

Traditional CI/CD pipelines face several challenges:

- Developers spend time manually investigating failed builds and deployments.
- Lengthy execution logs make error identification difficult.
- Temporary network and infrastructure issues interrupt pipeline execution.
- Repeated failures require repetitive troubleshooting.
- Recovery often depends on manual intervention.
- Limited visibility into historical pipeline failures makes performance analysis difficult.

SHIELD addresses these challenges through automated failure analysis and controlled recovery mechanisms.

## 3. Key Features

| Feature | Description |
|---|---|
| Automated Failure Detection | Identifies failures during CI/CD pipeline execution. |
| Webhook Integration | Connects GitHub Actions with backend services through webhook events. |
| Log Fetching | Retrieves relevant execution logs for failure investigation. |
| NLP-Based Analysis | Processes error logs and helps identify failure categories. |
| Intelligent Decision Engine | Uses rule-based and ML-based decision logic to determine suitable recovery actions. |
| Automated Recovery | Executes predefined recovery workflows for supported failures. |
| Pipeline Re-triggering | Initiates another pipeline execution after a recovery attempt, where applicable. |
| Database Management | Stores pipeline execution results and relevant historical information in MongoDB. |
| Analytics and Insights | Collects pipeline metrics and provides analytical insights. |
| Dashboard | Presents pipeline status, results, and performance information. |

## 4. System Architecture

SHIELD follows a layered architecture in which different components work together to detect failures, analyze errors, execute recovery actions, and monitor pipeline performance.

### Architecture Layers

| Layer | Components | Responsibility |
|---|---|---|
| 1. Developer Layer | Developer | Pushes code changes to the repository. |
| 2. Source Control Layer | GitHub Repository | Maintains source code and triggers workflows through repository events. |
| 3. CI/CD Layer | GitHub Actions, Build, Test, Deploy | Executes automated software integration and delivery workflows. |
| 4. Failure Detection Layer | Pipeline Failure Detection | Identifies unsuccessful pipeline execution. |
| 5. Integration Layer | Webhook, REST API Bridge | Transfers pipeline failure events to backend services. |
| 6. AI Intelligence Layer | Webhook Listener API, Log Fetcher, NLP Analyzer, Decision Engine, Auto-Healing Pipeline | Analyzes failures, determines suitable actions, and coordinates recovery. |
| 7. Database Layer | MongoDB, Pipeline Results | Stores pipeline execution results and relevant historical information. |
| 8. Analytics and Insights Layer | Metrics Collector, AI Insights | Collects performance metrics and generates analytical insights. |
| 9. Presentation Layer | Dashboard | Displays pipeline status, metrics, and analytical results. |

### Architecture Workflow

1. **Code Push:** A developer pushes code changes to the GitHub repository.
2. **Pipeline Execution:** GitHub Actions triggers the configured CI/CD workflow.
3. **Build, Test, and Deploy:** The pipeline executes the configured software delivery stages.
4. **Failure Detection:** If an execution failure occurs, the failure detection mechanism identifies it.
5. **Webhook Integration:** A webhook event transfers the failure information to the backend.
6. **Log Retrieval:** The Webhook Listener API receives the event, and the Log Fetcher Module retrieves relevant execution logs.
7. **Failure Analysis:** The NLP Analysis Engine processes the logs and identifies the likely failure category.
8. **Decision Making:** The Decision Engine evaluates the failure using rule-based and ML-based decision logic.
9. **Automated Recovery:** The Auto-Healing Pipeline executes an appropriate predefined recovery action.
10. **Pipeline Re-triggering:** The pipeline is triggered again where applicable.
11. **Result Storage:** Pipeline execution and recovery results are stored in MongoDB.
12. **Analytics:** The Metrics Collector and AI Insights components provide information about pipeline performance.
13. **Dashboard:** The results and insights are presented through the dashboard.

## 5. Technologies Used

| Technology | Purpose |
|---|---|
| **Python** | Core backend development, automation, and failure-handling logic. |
| **FastAPI** | Developing backend services and REST API endpoints. |
| **MongoDB** | Storing pipeline execution results and relevant records. |
| **Docker** | Containerizing applications and maintaining consistent environments. |
| **Docker Compose** | Building and running the frontend, backend, and database services together. |
| **GitHub Actions** | Automating CI/CD workflows, including build, test, and deployment stages. |
| **Natural Language Processing (NLP)** | Analyzing pipeline logs and identifying failure categories. |

### Additional Technical Concepts

| Concept | Application in SHIELD |
|---|---|
| CI/CD | Automating software integration, testing, and delivery. |
| REST APIs | Enabling communication between backend services. |
| Webhooks | Transferring pipeline execution events to the backend. |
| Rule-Based Engine | Mapping identified failures to predefined recovery actions. |
| ML-Based Decision Logic | Supporting decision-making within the AI intelligence layer. |
| Automated Recovery | Executing supported recovery workflows and validating their outcomes. |

## 6. Failure Scenarios

SHIELD focuses on identifying common failures encountered during software delivery workflows.

| Failure Category | Example |
|---|---|
| Dependency Failure | Missing or unavailable Python packages. |
| Build Failure | Compilation or build-related errors. |
| Docker Failure | Container startup or execution issues. |
| Network Failure | Connection timeouts or communication errors. |
| Deployment Failure | Deployment or service execution problems. |

**Note:** Failure classification and automated recovery are different capabilities. Not every identified failure necessarily has an automated recovery action. The system attempts predefined recovery actions only for supported scenarios. Unknown or unsafe failures should be escalated for manual investigation.

## 7. Failure Recovery and Validation

The recovery process follows a controlled decision-making approach:

1. Analyze the failure information.
2. Identify the likely failure category.
3. Evaluate the available recovery rules.
4. Select an appropriate predefined action.
5. Execute the recovery workflow.
6. Re-trigger the pipeline where applicable.
7. Verify the execution outcome.
8. Store the recovery results for analysis.

This approach helps reduce repetitive troubleshooting while maintaining controlled recovery behavior.

## 8. Database Management

MongoDB acts as the database layer for storing pipeline execution results and relevant historical information.

The stored information can support:

- Historical pipeline execution tracking.
- Identified failure categories.
- Recovery actions attempted.
- Successful and unsuccessful recovery outcomes.
- Pipeline performance analysis.

## 9. Analytics and Dashboard

The analytics layer provides visibility into pipeline performance and recovery outcomes.

| Component | Responsibility |
|---|---|
| Metrics Collector | Collects relevant pipeline and recovery metrics. |
| AI Insights | Provides analytical insights based on available execution information. |
| Dashboard | Presents pipeline results, metrics, and insights in a centralized interface. |

### Evaluation Metrics

The following metrics can be used to evaluate SHIELD:

| Metric | Measurement |
|---|---|
| Failure Classification Accuracy | Percentage of failures correctly assigned to their expected categories. |
| Recovery Rate | Percentage of supported failures successfully recovered. |
| Re-trigger Success Rate | Percentage of successful pipeline executions after recovery attempts. |
| Debugging Time Reduction | Reduction in troubleshooting time compared with manual investigation. |

*Note: Actual performance percentages should be included only after conducting controlled tests and recording the results.*

## 10. Team Contribution

**Team Size:** 4 Members

My contributions to SHIELD included:

- Contributing to backend development using Python and FastAPI.
- Implementing failure-analysis workflows.
- Developing rule-based recovery logic.
- Integrating pipeline execution and recovery processes.
- Working with Docker and GitHub Actions.
- Testing failure scenarios and validating recovery outcomes.

## 11. How to Run the Project Using Docker

SHIELD uses Docker Compose to run the frontend, backend, and MongoDB services together. Docker manages the application containers and service dependencies.

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Git
- Internet connection for downloading Docker images and dependencies.

### Step 1: Clone the Repository

```bash
git clone https://github.com/minakshi015/Self-Healing-CI-CD-Pipelines.git
```

### Step 2: Navigate to the Repository

```bash
cd Self-Healing-CI-CD-Pipelines
```

### Step 3: Configure Environment Variables

Create a `.env` file in the repository root and add the environment variables required by the backend.

Use the variable names expected by the application's configuration. Keep sensitive credentials and API keys private.

### Step 4: Start Docker Desktop

Open Docker Desktop and wait until the Docker Engine is running.

### Step 5: Build and Start the Application

Execute the following command from the repository root:

```bash
docker compose up --build
```

This command builds the required images and starts the services defined in `docker-compose.yml`.

### Step 6: Access the Application

Once the containers are running, access the services:

| Service | Local Address |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| FastAPI Swagger Documentation | http://localhost:8000/docs |
| MongoDB | localhost:27017 |

### Step 7: Check Running Containers

Open another terminal and execute:

```bash
docker compose ps
```

### Step 8: View Application Logs

To view logs from all services:

```bash
docker compose logs -f
```

To view backend logs:

```bash
docker compose logs -f backend
```

To view frontend logs:

```bash
docker compose logs -f frontend
```

### Step 9: Stop the Application

To stop and remove the running containers:

```bash
docker compose down
```

To stop the application and remove its persisted database volume:

```bash
docker compose down -v
```

**Warning:** The second command deletes persisted MongoDB data. Use it only when you intend to reset the database.

## 12. Future Enhancements

- Expand support for additional pipeline failure categories.
- Improve NLP-based failure classification.
- Introduce configurable recovery policies.
- Enhance historical failure analysis.
- Improve dashboard visualizations and reporting.
- Strengthen recovery validation and monitoring.
- Extend integration with additional CI/CD platforms.

## 13. Conclusion

SHIELD demonstrates how AI-assisted analysis and automation can improve the reliability of CI/CD workflows.

By combining Python, FastAPI, NLP-based log analysis, intelligent decision-making, Docker, GitHub Actions, and MongoDB, the platform provides an approach to identifying pipeline failures, executing supported recovery actions, and analyzing execution outcomes.

**SHIELD — Detect. Analyze. Recover. Validate.**

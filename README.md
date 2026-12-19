# Developer Support Memory Agent

An AI-powered, memory-enabled developer support application designed to help developers troubleshoot programming errors, retrieve similar past issues, and retain useful debugging knowledge across support sessions.

## Project Overview

The Developer Support Memory Agent combines AI-powered troubleshooting with persistent memory to provide context-aware developer assistance.

It uses **Groq** to generate troubleshooting responses and **Hindsight** as its persistent memory system for retaining, recalling, and reflecting on previous debugging experiences.

A lightweight SQL database (SQLite by default) maintains session history, status, chat logs, and event records. It does not replace Hindsight memory.

## Key Features

- **AI-Powered Troubleshooting:** Analyzes programming errors and generates explanations and suggested solutions.
- **Persistent Memory:** Retains and retrieves useful information from previous troubleshooting sessions using Hindsight.
- **Similar Error Detection:** Finds previously encountered errors related to the current issue.
- **Troubleshooting History:** Stores and displays previous debugging sessions.
- **Session Details:** Provides detailed information about individual troubleshooting sessions.
- **Feedback System:** Allows developers to mark suggested solutions as successful or unsuccessful.
- **Follow-up Chat:** Supports additional questions about troubleshooting results.
- **Knowledge Base:** Provides an endpoint to search available troubleshooting knowledge.
- **Dashboard and Insights:** Provides an overview of troubleshooting activity and memory statistics.

## Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| FastAPI | REST API framework |
| Groq API | AI-powered troubleshooting |
| Hindsight | Persistent memory and retrieval |
| SQLite | Session history and event storage |
| JavaScript | Frontend functionality |
| HTML / CSS | Frontend interface |
| Swagger UI | API documentation and testing |

## Project Architecture

The application consists of three main components:

### 1. Frontend
Provides the user interface for submitting programming errors, viewing troubleshooting results, accessing history, and interacting with the support agent.

### 2. Backend
Built using FastAPI. It handles API requests, communicates with Groq, manages sessions, and integrates with Hindsight.

### 3. Memory System
Uses Hindsight to retain and recall previous troubleshooting information, helping the agent provide context-aware support.

## Project Structure

```text
developer-support-memory-agent/
│
├── frontend/
│
├── backend/
│   ├── api.py
│   ├── agent.py
│   └── hindsight_memory.py
│
├── data/
│
├── .env.example
├── requirements.txt
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Python 3.10 or later (use the version supported by your dependencies)
- Node.js and npm (if required by your frontend)
- Git
- Groq API key
- Hindsight configuration

### 1. Clone the Repository

```bash
git clone https://github.com/suhithavipparthi-sudo/Developer_support_memory_agent.git
```

### 2. Navigate to the Project

```bash
cd Developer_support_memory_agent
```

### 3. Create a Virtual Environment

```bash
python -m venv .venv
```

### 4. Activate the Environment (Windows)

```bash
.venv\Scripts\activate
```

### 5. Install Dependencies

```bash
pip install -r requirements.txt
```

### 6. Configure Environment Variables

Create a `.env` file using `.env.example` as a reference.

Add the required configuration values, including your Groq API key and Hindsight settings.

**Important:** Never upload your actual `.env` file or API keys to GitHub.

### 7. Start the Backend

```bash
cd backend
uvicorn api:app --reload --port 8000
```

### 8. Access the API Documentation

Open the following URL in your browser:

http://127.0.0.1:8000/docs

Health check:

http://127.0.0.1:8000/api/health

## API Endpoints

All API routes are available under `/api`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Checks backend health |
| POST | `/api/troubleshoot` | Analyzes programming errors |
| GET | `/api/similar-errors` | Retrieves similar historical errors |
| GET | `/api/history` | Retrieves troubleshooting history |
| GET | `/api/history/{session_id}` | Retrieves session details |
| POST | `/api/feedback` | Records solution feedback |
| POST | `/api/chat` | Handles follow-up questions |
| GET | `/api/knowledge-base` | Searches the knowledge base |

## API Usage Examples

### 1. Troubleshooting API

**POST** `/api/troubleshoot`

Example request:

```json
{
  "language": "Python",
  "framework": "FastAPI",
  "message": "ModuleNotFoundError: No module named 'requests'"
}
```

The API analyzes the error and returns a summary, root cause, explanation, suggested steps, and memory-related information.

### 2. Similar Errors API

**GET** `/api/similar-errors`

Example query:

```text
message=ModuleNotFoundError: No module named 'requests'
language=Python
framework=FastAPI
```

Retrieves similar errors from available session and memory records.

### 3. History API

**GET** `/api/history`

Retrieves previously stored troubleshooting sessions.

### 4. Feedback API

**POST** `/api/feedback`

Records whether a suggested solution worked or did not work.

### 5. Chat API

**POST** `/api/chat`

Allows developers to ask follow-up questions about an existing troubleshooting session.

### 6. Knowledge Base API

**GET** `/api/knowledge-base`

Searches available troubleshooting records using language, category, and search query filters.

## Memory Integration

Hindsight provides persistent memory capabilities through:

- **Retain:** Stores useful troubleshooting information.
- **Recall:** Retrieves relevant information from previous sessions.
- **Reflect:** Generates insights from retained memories.

The application distinguishes between successful memory operations and unavailable memory services.

If Hindsight is unavailable, the application reports the memory status instead of incorrectly claiming that information was retained.

## Testing

The backend API can be tested using Swagger UI.

1. Start the backend server.
2. Open `http://127.0.0.1:8000/docs`.
3. Select an API endpoint.
4. Click **Try it out**.
5. Enter the required parameters or request body.
6. Click **Execute**.
7. Review the response and HTTP status code.

## Future Enhancements

- Expand the knowledge base with more programming errors and solutions.
- Improve similar-error retrieval accuracy.
- Support additional programming languages and frameworks.
- Improve dashboard analytics and memory insights.
- Enhance frontend usability and responsiveness.

## Author

**Suhitha Vipparthi**

GitHub: https://github.com/suhithavipparthi-sudo

## License

License information will be added as the project develops.

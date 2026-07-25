# 🎓 StudyMind AI — Master Study Agent (IBM WatsonX Orchestrate)

![IBM WatsonX Orchestrate](https://img.shields.io/badge/IBM%20WatsonX-Orchestrate-blue?style=for-the-badge&logo=ibm)
![FastAPI](https://img.shields.io/badge/FastAPI-0.110.0+-009688?style=for-the-badge&logo=fastapi)
![JavaScript](https://img.shields.io/badge/Frontend-HTML5%20%2F%20CSS3%20%2F%20JS-f7df1e?style=for-the-badge&logo=javascript)
![Python](https://img.shields.io/badge/Python-3.9+-3776AB?style=for-the-badge&logo=python)

**StudyMind AI — Master Study Agent** is a next-generation, AI-driven study platform engineered for IBM WatsonX Orchestrate. Built with a resilient **Dual-Engine Architecture**, it orchestrates three specialized AI sub-agents (**Planner Agent**, **Study Agent**, and **Document Agent**) to deliver personalized study schedules, concept explanations, interactive quiz generation, and PDF document Q&A parsing with zero downtime.

---

## 🌟 Key Features & Specialized Agents

### 🧠 1. Dual-Engine Architecture
- **Primary Engine**: Direct integration with **IBM WatsonX Orchestrate** APIs and embedded Web Chat widget (`wxoLoader.js`).
- **Fallback Engine**: Local FastAPI intelligent study engine that automatically takes over if network connectivity or WatsonX CORS configurations are unavailable, ensuring continuous student productivity.

---

### 🤖 2. Multi-Agent Orchestration
- 🗓️ **Planner Agent**:
  - Generates spaced repetition study schedules based on exam dates.
  - Crafts customized daily routines, exam countdown strategies, and review milestones.
- 📚 **Study Agent**:
  - Explains complex academic topics using intuitive analogies and simplified definitions.
  - Generates interactive multiple-choice quizzes with instant grading, scoring breakdown, and feedback.
- 📄 **Document Agent**:
  - Accepts uploaded lecture notes, summaries, and PDF files.
  - Extracts text using PyPDF2 / `pypdf` and answers contextual questions based strictly on uploaded study material.

---

### 🛠️ 3. Built-In IBM WatsonX Diagnostic Panel
- Automated CORS and API reachability verification.
- Live endpoint status checking (`au-syd`, `us-south`, etc.) and IAM token status testing.
- Step-by-step guidance for whitelisting web domains in the IBM Cloud Console.

---

### 🎨 4. Modern Glassmorphism Dashboard
- Dark-mode responsive UI with sleek glassmorphism aesthetic.
- Interactive tab navigation, agent switching, live chat UI, quiz modal, and document upload manager.

---

## 🏗️ Project Structure

```
master_study_agent/
├── app.js                          # Frontend client logic (Chat UI, Quiz system, WatsonX loader)
├── index.html                      # Main HTML5 Single-Page Application interface
├── style.css                       # Modern glassmorphism CSS design system
├── main.py                         # FastAPI backend server & WatsonX API proxy engine
├── requirements.txt                # Python backend dependencies
├── WATSONX_INTEGRATION_GUIDE.md    # IBM WatsonX setup & CORS troubleshooting guide
├── env.example                     # Sample environment variable template
├── .env                            # Active environment configuration (git ignored)
└── README.md                       # Main project documentation
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Python 3.9 or higher
- `pip` (Python package manager)
- IBM Cloud account with **WatsonX Orchestrate** instance configured (optional for fallback mode)

---

### 1. Clone the Repository
```bash
git clone https://github.com/ssarkan07/StudyAgent-IBM-Cloud-Agent.git
cd StudyAgent-IBM-Cloud-Agent
```

---

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

---

### 3. Environment Configuration
Create a `.env` file in the project root (or copy from `env.example`):

```bash
cp env.example .env
```

Edit `.env` with your IBM WatsonX Orchestrate credentials:

```env
WATSONX_AGENT_ID=b1092993-c19c-445b-b8e5-7ce77843b5d1
WATSONX_ORCHESTRATION_ID=e1d0607edf4346f7bed5077a53e55500_2e252bcb-7763-457e-b40d-7847600bc951
WATSONX_HOST_URL=https://au-syd.watson-orchestrate.cloud.ibm.com
WATSONX_DEPLOYMENT_PLATFORM=ibmcloud
WATSONX_CRN=crn:v1:bluemix:public:watsonx-orchestrate:au-syd:a/e1d0607edf4346f7bed5077a53e55500:2e252bcb-7763-457e-b40d-7847600bc951::
IBM_CLOUD_API_KEY=your_ibm_cloud_api_key
WATSONX_API_KEY=your_watsonx_api_key
WATSONX_PROJECT_ID=your_watsonx_project_id
```

---

## 🚀 Running the Application

Start the FastAPI backend server:

```bash
python main.py
```
*or directly with Uvicorn:*
```bash
uvicorn main:app --reload --port 8000
```

Open your browser and navigate to:
👉 **`http://localhost:8000`**

---

## 🔌 API Endpoints Summary

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `GET /` | `GET` | Serves the main Single-Page Web Dashboard |
| `POST /api/chat` | `POST` | Processes chat prompts via IBM WatsonX or Fallback Engine |
| `POST /api/upload` | `POST` | Uploads PDF/Text study notes for contextual document Q&A |
| `GET /api/documents` | `GET` | Lists currently active session uploaded documents |
| `GET /api/diagnostics` | `GET` | Runs health check and CORS diagnostic tests for WatsonX APIs |
| `GET /api/config` | `GET` | Exposes public configuration parameters for frontend client |

---

## 🚨 IBM WatsonX Orchestrate CORS Setup

If you experience CORS or `403 Forbidden` issues when loading the WatsonX web chat widget:

1. Log into your **IBM Cloud Console** → **WatsonX Orchestrate**.
2. Navigate to **Agents** → `Master Study Agent`.
3. Under **Channels / Web Chat Integration**, locate **Allowed Web Domains**.
4. Add `http://localhost:8000` and `http://127.0.0.1:8000`.
5. For full diagnostic details, see [WATSONX_INTEGRATION_GUIDE.md](file:///e:/IBM/master_study_agent/WATSONX_INTEGRATION_GUIDE.md).

---

## 📄 License

This project is licensed under the MIT License — see the LICENSE file for details.

---

## 👥 Acknowledgments

- **IBM WatsonX Orchestrate** for providing multi-agent orchestration capabilities.
- Developed for the **IBM Cloud Agent Hackathon / AI Study Agent Initiative**.

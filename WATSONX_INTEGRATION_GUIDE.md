# IBM WatsonX Orchestrate — Integration & Diagnostic Guide

This guide provides step-by-step instructions to integrate IBM WatsonX Orchestrate agents into web applications, fix common CORS / authentication errors, and utilize StudyMind AI's dual-engine architecture.

---

## 🚨 Root Causes of WatsonX Orchestrate Integration Error

When integrating an embedded agent (`wxoLoader.js` script) into a custom frontend, browser console errors like the following often occur:
- `Access to XMLHttpRequest at 'https://au-syd.watson-orchestrate.cloud.ibm.com/...' has been blocked by CORS policy`
- `WebSocket connection failed with 403 Forbidden`
- Agent widget rendering as a blank container

### Causes:
1. **Allowed Web Domains Missing**: IBM Cloud blocks embedded web chat requests unless your domain (`http://localhost:8000`, `http://127.0.0.1:8000`, or production domain) is whitelisted in IBM Cloud.
2. **Draft / Unpublished Agent**: If the agent ID is not published in the WatsonX Orchestrate console, external loader calls fail.
3. **Region Endpoint Mismatch**: Host URL mismatch (e.g. `au-syd.watson-orchestrate.cloud.ibm.com` vs `us-south.watson-orchestrate.cloud.ibm.com`).
4. **Authentication Requirements**: The agent is set to require user authentication / identity tokens without providing an identity token generator in `chatOptions`.

---

## 🛠️ Step-by-Step Solution in IBM Cloud Console

### Step 1: Whitelist Your Web Domain (Fix CORS)
1. Log in to your **IBM Cloud Console** and navigate to **WatsonX Orchestrate**.
2. Go to **Agents** → Select `Master Study Agent` (ID: `b1092993-c19c-445b-b8e5-7ce77843b5d1`).
3. Click on **Channels** / **Web Chat Integration**.
4. Scroll to **Allowed Web Domains**.
5. Add the following entries:
   - `http://localhost:8000`
   - `http://127.0.0.1:8000`
   - *(Optional)* Your deployed production URL (e.g. `https://your-domain.com`)
6. Save changes.

### Step 2: Publish the Agent
1. In the WatsonX Orchestrate builder, verify all three sub-agents (**Planner Agent**, **Study Agent**, **Document Agent**) are linked to the Orchestrator.
2. Click **Publish** to create a production snapshot.

### Step 3: Verify `.env` Configuration
Ensure your `.env` file in `master_study_agent` contains:
```env
WATSONX_AGENT_ID=b1092993-c19c-445b-b8e5-7ce77843b5d1
WATSONX_ORCHESTRATION_ID=e1d0607edf4346f7bed5077a53e55500_2e252bcb-7763-457e-b40d-7847600bc951
WATSONX_HOST_URL=https://au-syd.watson-orchestrate.cloud.ibm.com
WATSONX_DEPLOYMENT_PLATFORM=ibmcloud
WATSONX_CRN=crn:v1:bluemix:public:watsonx-orchestrate:au-syd:a/e1d0607edf4346f7bed5077a53e55500:2e252bcb-7763-457e-b40d-7847600bc951::
IBM_CLOUD_API_KEY=Pb0qNvnJPC_rZjmm9rEOlo3nZHtsfHGnBLHDXpL0LwXk
WATSONX_API_KEY=q6fscnBGesY1rCKrao4xMdw9wUjo07Sv6VpxAPnr1FvJ
WATSONX_PROJECT_ID=cbd3d247-f466-4a13-ae1d-2ea701851b5b
```

---

## ⚡ StudyMind AI Dual-Engine Architecture

To ensure zero downtime for students, StudyMind AI implements a **Dual-Engine Design**:

1. **WatsonX Orchestrate Direct Engine**:
   - Proxies server-side chat requests to IBM WatsonX APIs via `POST /api/chat` using IBM IAM OAuth tokens.
   - Embeds `wxoLoader.js` script in the browser when CORS is allowed.

2. **Standalone Intelligent Study Agent Engine**:
   - If direct browser CORS fails or network is offline, the application seamlessly activates the built-in **StudyMind AI Engine**.
   - Handles:
     - 🗓️ **Planner Agent**: Generates spaced repetition study schedules & exam countdown plans.
     - 📚 **Study Agent**: Answers questions, explains concepts with analogies, and creates interactive practice quizzes with immediate feedback.
     - 📄 **Document Agent**: Reads uploaded PDFs/notes via `POST /api/upload` and answers questions based on document context.

---

## 🧪 Live Connection Testing

Run the FastAPI server and open the built-in diagnostic tool:

```bash
pip install -r requirements.txt
python main.py
```

Then open `http://localhost:8000` and click **"View WatsonX CORS Diagnostic"** in the Study Chatbot section or visit `http://localhost:8000/api/diagnostics`.

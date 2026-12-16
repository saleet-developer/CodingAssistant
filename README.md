# SaleetAI Coding Assistant

A coding-assistant application built around **SaleetAI's fine-tuned Qwen2.5-Coder model**. This repository brings together the model-facing API, a React-based chat interface, and the documentation/notebooks for the model-development workflow.

> **Project status:** The repository contains a starter frontend and FastAPI backend. The training notebooks are added separately by the project author. The backend currently uses Hugging Face Hub's `InferenceClient`; a successful test in the Hugging Face model page does not, by itself, guarantee that the model is available through the serverless Inference Providers API. Confirm the inference route and credentials before describing the full web app as live or deployed.

## Project links

- **Fine-tuned model:** [SALEETAI/coding-agent-qwen-sft-v3](https://huggingface.co/SALEETAI/coding-agent-qwen-sft-v3)
- **GGUF model:** [SALEETAI/coding-agent-qwen-sft-v3-GGUF](https://huggingface.co/SALEETAI/coding-agent-qwen-sft-v3-GGUF)
- **Base model:** [Qwen2.5-Coder-7B-Instruct](https://huggingface.co/unsloth/Qwen2.5-Coder-7B-Instruct-bnb-4bit)

## Overview

The goal of this project is to package a fine-tuned code model with a clean, usable chat interface and a maintainable API layer. The model-development work and the application layer are documented separately so readers can understand both how the model was adapted and how the application is structured.

### Current application capabilities

- React + TypeScript chat workspace built with Vite.
- FastAPI backend exposing health and chat endpoints.
- Configurable model ID and Hugging Face token through backend environment variables.
- Chat request validation with Pydantic.
- Loading, error, and offline/demo UI states.
- Responsive dark interface for coding conversations.

### Not implemented yet

The current application is a **chat interface**, not a fully autonomous coding agent. These capabilities should not be claimed as available until they are implemented and tested:

- Repository indexing or codebase-aware retrieval.
- File creation, editing, or patch application.
- Terminal or sandboxed code execution.
- Tool calling / multi-step agent workflows.
- Persistent conversation history or user authentication.
- Streaming token responses.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite, CSS, Lucide icons |
| Backend | Python, FastAPI, Pydantic, Uvicorn |
| Model access | Hugging Face Hub `InferenceClient` |
| Model artifacts | Hugging Face Hub (model and GGUF repositories) |

## Repository structure

```text
CodingAssistant/
├── frontend/
│   ├── src/
│   │   ├── lib/
│   │   │   └── api.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   └── schemas.py
│   ├── .env.example
│   └── requirements.txt
├── notebooks/
│   └── README.md
├── .gitignore
└── README.md
```

Add your actual data-preparation, SFT, DPO, and evaluation notebooks to `notebooks/`. Update this tree after adding them so that the documentation matches the files committed to GitHub. Do not add datasets, model-weight files, credentials, or private training data to the repository.

## Getting started

### Prerequisites

- Python 3.10 or newer.
- Node.js 18 or newer and npm.
- A Hugging Face access token if the selected inference route requires authentication.
- Access to an inference provider or endpoint that can serve the selected model. Model files being present on the Hub does not automatically mean that a hosted inference API is available for that model.

### 1. Clone the repository

```bash
git clone https://github.com/SALEETAI/CodingAssistant.git
cd CodingAssistant
```

If your GitHub username or repository name differs, replace the URL with your actual repository URL.

### 2. Configure and start the backend

```bash
cd backend
python -m venv .venv
```

Activate the environment:

```powershell
# Windows PowerShell
.venv\Scripts\Activate.ps1
```

```bash
# macOS / Linux
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Copy `.env.example` to `.env` and configure the values:

```env
HF_TOKEN=hf_your_token_here
HF_MODEL_ID=SALEETAI/coding-agent-qwen-sft-v3
FRONTEND_ORIGIN=http://localhost:5173
```

Start the API from the `backend/` directory:

```bash
uvicorn app.main:app --reload --port 8000
```

Useful local URLs:

- Health check: <http://localhost:8000/api/health>
- Interactive API documentation: <http://localhost:8000/docs>

### 3. Start the frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>.

The frontend uses `http://localhost:8000` by default. To use another backend URL, create `frontend/.env.local` with:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Restart the Vite development server after changing environment variables.

## API

### `GET /api/health`

Returns basic API status and the configured model identifier. This checks the FastAPI process and configuration; it does not guarantee that an inference request will succeed.

### `POST /api/chat`

Example request:

```json
{
  "messages": [
    {
      "role": "user",
      "content": "Write a Python function that checks whether a number is prime. Explain its time complexity."
    }
  ],
  "temperature": 0.4,
  "max_tokens": 1200
}
```

The API validates the conversation payload, sends the messages to the configured Hugging Face inference route, and returns the generated reply and model ID.

## Model-development workflow

The Hugging Face model repositories contain the published model artifacts. The `notebooks/` directory in this GitHub repository should contain the actual notebooks used for the project's data preparation, supervised fine-tuning (SFT), preference/DPO work, and evaluation, as applicable.

When documenting results, include only metrics that were measured and can be reproduced from the notebook or evaluation logs. Clearly identify the dataset, evaluation split, metric definition, and comparison baseline. Do not present illustrative or estimated numbers as measured results.

## Security and responsible use

- Never commit `.env`, Hugging Face tokens, API keys, or other credentials.
- Keep inference credentials in the backend; never expose them through `VITE_` frontend variables.
- Review notebook outputs and cell contents for secrets before committing.
- Do not upload datasets or model weights unless you have the rights to redistribute them and have intentionally chosen to host those files in Git.
- Treat generated code as untrusted. Review and test it before running it.
- If code execution is added later, use an isolated sandbox with strict resource and network controls. Do not execute user-submitted code directly on the API host.

## Roadmap

- [x] React + TypeScript chat interface starter.
- [x] FastAPI chat and health API starter.
- [x] Hugging Face model repository published.
- [ ] Verify and document the exact hosted inference route used by the application.
- [ ] Add the original data-preparation and training notebooks.
- [ ] Add reproducible base-versus-fine-tuned evaluation results.
- [ ] Add project screenshots and an architecture diagram.
- [ ] Add automated tests and CI checks.
- [ ] Explore repository-aware context and safe, approval-based code editing.

## License

No license has been selected in this starter repository yet. Add a `LICENSE` file only after choosing the license you intend to apply to your original code. A model's license does not automatically determine the license for this repository, and third-party datasets/code may have separate terms.

---

**Maintainer:** Huzaifa Fayaz · **Project:** SaleetAI Coding Assistant

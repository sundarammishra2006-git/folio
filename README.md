# Folio — Resume Improvement

A responsive React and FastAPI web app for reviewing text-based PDF resumes. It
extracts common sections, detects skills, reports transparent rule-based checks,
compares resume skills with an optional target role, and can request evidence-based
AI suggestions.

## Run locally

Requirements: Python 3.9+ and Node.js 18+.

1. In the project root, create and activate a Python environment, then install
   the API dependencies:

   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```

2. In a second terminal, install the frontend packages and start the web app:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

3. Start the API from the project root in the first terminal:

   ```powershell
   uvicorn app:app --reload
   ```

4. Open the Vite URL printed in the second terminal (usually
   `http://127.0.0.1:5173`).

For AI suggestions, configure `OPENAI_API_KEY` in the API terminal before
starting the server. Optionally set `OPENAI_BASE_URL` for an OpenAI-compatible
endpoint and `OPENAI_MODEL` for its chat model (defaults to `gpt-4o-mini`).
AI suggestions are sent only after the user checks the consent box and requests
them. The API does not save uploaded PDFs. Avoid sending unredacted personal
information to an AI provider unless you are comfortable with its data policies.

## Deploy to Vercel

The Vercel configuration builds the React frontend and deploys the FastAPI app,
which serves both the site and API from one origin.

1. Push the project root (including `app.py`, `requirements.txt`, `pyproject.toml`,
   `vercel.json`, `build.py`, and `frontend/`) to GitHub.
2. Import that repository into Vercel. Set the **Root Directory** to the project
   root, not `frontend`.
3. In the Vercel project settings, add `OPENAI_API_KEY` as an environment
   variable if you want AI suggestions. Optionally add `OPENAI_MODEL` and
   `OPENAI_BASE_URL` for another OpenAI-compatible provider.
4. Deploy. Vercel runs `build.py` to build the React site, then serves it and
   the API through the FastAPI entrypoint.

Vercel Hobby functions accept request bodies up to 4.5 MB by default. This app
caps PDFs at 4 MB to leave room for multipart upload fields. Larger uploads need
a different upload architecture or a plan that supports larger request bodies.
See [Vercel's FastAPI deployment guide](https://vercel.com/docs/frameworks/backend/fastapi)
and [function request-body limits](https://vercel.com/docs/functions/limitations#request-body-size).

## Score transparency and limitations

The score combines section coverage (40 points), experience-bullet specificity
(30 points), and optional target-role skill overlap (30 points). Without a target
role the score is normalized over the 70 available points. Bullet specificity
counts bullets containing an obvious numeric or currency/percentage metric; it
does not determine whether an outcome is true. Skill and section detection are
heuristic and should be reviewed.

This MVP extracts embedded PDF text; scanned/image-only resumes require OCR and
are not supported. The API limits PDF uploads to 4 MB for Vercel compatibility.

## Tests

Run analyzer tests with `python -m unittest discover -s tests`.

# YTWali - YouTube Transcript Chat

YTWali is a Python command-line application that lets you chat with the transcript of a YouTube video. It downloads an English or Hindi transcript, splits it into searchable chunks, creates semantic embeddings, stores them locally with ChromaDB, retrieves relevant context, and generates answers with Groq.

> The project answers questions only from the selected video's transcript. It does not browse the internet or use information outside the retrieved context.

## Features

- Accepts a YouTube video ID directly in the terminal
- Downloads English transcripts first and falls back to Hindi
- Handles disabled transcripts and unavailable languages
- Splits long transcripts into overlapping text chunks
- Generates embeddings with `sentence-transformers/all-MiniLM-L6-v2`
- Stores and searches transcript embeddings locally with ChromaDB
- Uses Maximum Marginal Relevance (MMR) retrieval for relevant context
- Generates concise answers with the Groq `openai/gpt-oss-20b` model
- Supports multiple questions in one interactive session
- Keeps API keys outside source control with environment variables
- Pins package versions for repeatable installations

## How It Works

```text
YouTube Video ID
      |
      v
YouTube Transcript API
      |
      v
Text chunking
      |
      v
Hugging Face sentence embeddings
      |
      v
Local ChromaDB vector store
      |
      v
MMR retrieval
      |
      v
Groq language model
      |
      v
Answer from transcript context
```

### Processing flow

1. The user enters a YouTube video ID.
2. `youtube-transcript-api` retrieves the English transcript, or Hindi when English is unavailable.
3. `RecursiveCharacterTextSplitter` divides the transcript into 1000-character chunks with 200-character overlap.
4. Sentence Transformers converts each chunk into a numerical embedding.
5. ChromaDB stores the embeddings in `YT_data/`.
6. The user's question is matched with the most relevant transcript chunks using MMR retrieval.
7. LangChain sends the retrieved context and question to Groq.
8. The answer is printed in the terminal.

## Technology Stack

| Technology | Purpose |
|---|---|
| Python | Main application language |
| LangChain | Prompt, model, retrieval, and chain orchestration |
| LangChain Groq | Groq chat-model integration |
| YouTube Transcript API | Retrieval of video transcripts |
| Hugging Face Transformers | Access to embedding and language-model ecosystem |
| Sentence Transformers | Semantic text embedding generation |
| PyTorch | Neural-network runtime |
| ChromaDB | Local persistent vector database |
| LangChain Chroma | LangChain-Chroma integration |
| python-dotenv | Loading API keys from `.env` |
| Pydantic | Structured data validation |
| NumPy | Numerical array operations |
| scikit-learn | Machine-learning and similarity utilities |
| Beautiful Soup / PyPDF | Optional document loading and web/PDF processing tools |
| FastAPI | Backend API integration layer |
| React + Vite | Responsive web interface |
| Tailwind CSS | Component and application styling |
| Axios | Frontend API communication |
| Lucide React | Accessible interface icons |
| React Markdown | Rendering formatted AI responses |

For a package-by-package explanation, see [tools.md](tools.md).

## Project Structure

```text
YTWali/
|-- main.py                        # Interactive application entry point
|-- requirements.txt               # Pinned Python dependencies
|-- tools.md                       # Explanation of project tools and libraries
|-- .env                           # Local API keys (ignored by Git)
|-- .gitignore                     # Files excluded from source control
|-- YT_data/                       # Generated ChromaDB data (ignored by Git)
`-- chatSystem/
    |-- transcript_loader.py       # Downloads and selects transcripts
    |-- text_splitter.py           # Splits transcripts into chunks
    |-- embaddingText.py           # Creates embeddings and the vector store
    |-- retriever.py              # Configures semantic retrieval
    |-- generation.py             # Builds the Groq answer chain
    `-- augmentation.py           # Shared prompt reference
```
The web application adds:

```text
backend.py                       # FastAPI integration endpoints
frontend/
|-- src/
|   |-- App.jsx                 # Responsive application layout
|   |-- index.css               # Tailwind and custom design styles
|   |-- services/api.js         # Centralized Axios API client
|   `-- utils/youtube.js        # YouTube URL and ID parsing
|-- vite.config.js              # Vite and Tailwind configuration
`-- .env.example                # Frontend environment template
```

## Requirements

- Windows 10/11, Linux, or macOS
- Python 3.10 or newer
- Internet access
- A Groq API key
- A YouTube video with an available English or Hindi transcript

CPU usage is sufficient for the default embedding model. Performance is faster with hardware acceleration supported by PyTorch.

## Installation

### 1. Clone the repository

```bash
git clone <your-github-repository-url>
cd YTWali
```

### 2. Create a virtual environment

Windows PowerShell:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

Linux or macOS:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install dependencies

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 4. Configure environment variables

Copy the safe environment template and add your own key:

```powershell
Copy-Item .env.example .env
```

Then edit `.env`:

```env
GROQ_API_KEY=your_groq_api_key
```

Optional Hugging Face configuration:

```env
HUGGINGFACEHUB_API_TOKEN=your_hugging_face_token
```

Get a Groq API key from the [Groq Console](https://console.groq.com/). Create a Hugging Face access token only if a model or operation requires authentication.

Never commit `.env`, API keys, tokens, or credentials to Git.

## Usage

Run the application from the project root:

```bash
python main.py
```

Enter a YouTube video ID, not the complete URL:

```text
Enter YouTube Video ID: dQw4w9WgXcQ
```

After processing, ask any question that can be answered from the transcript:

```text
Ask a question: What is the main topic of this video?
Ask a question: Summarize the key points
Ask a question: exit
```

Type `exit` to end the session.

## Web Application

YTWali also includes a professional React interface backed by FastAPI. The React app does not contain or receive Groq or Hugging Face credentials.

### Start the backend

From the project root:

```powershell
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn backend:app --host 127.0.0.1 --port 8000 --reload
```

Verify the API:

```text
http://127.0.0.1:8000/api/health
http://127.0.0.1:8000/docs
```

### Start the React frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

For a custom backend address, copy the environment template:

```powershell
Copy-Item frontend\.env.example frontend\.env
```

Set:

```env
VITE_API_BASE_URL=http://localhost:8000
```

### Web API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Check API availability |
| `POST` | `/api/videos/process` | Validate a video ID, load the transcript, split text, generate embeddings, and prepare retrieval |
| `POST` | `/api/chat` | Ask a question about the currently processed video |
| `POST` | `/api/reset` | Clear the active in-memory video session |

Example process request:

```json
{
  "video_id": "dQw4w9WgXcQ"
}
```

Example chat request:

```json
{
  "question": "Summarize this video"
}
```

The FastAPI session is in-memory for the MVP. Restarting the backend clears the active video. The React sidebar only displays videos that were successfully processed during the active frontend session.

## Input and Video Compatibility

- Enter the video ID from a YouTube URL, for example `dQw4w9WgXcQ` from `https://www.youtube.com/watch?v=dQw4w9WgXcQ`
- English subtitles are preferred
- Hindi subtitles are used as a fallback
- Videos with transcripts disabled cannot be processed
- Videos without English or Hindi transcripts cannot be processed
- Private, removed, restricted, or age-gated videos may not expose transcripts

## Configuration

### Text chunking

The default chunk configuration is:

- Chunk size: `1000` characters
- Overlap: `200` characters

Change it in `main.py`:

```python
chunks = split_text(transcript, 1000, 200)
```

### Retrieval

The retriever uses MMR with:

- `k = 1` returned document
- `fetch_k = 10` candidate documents
- `lambda_mult = 0.5` balancing relevance and diversity

These settings are in `chatSystem/retriever.py`.

### Model

The answer model is configured in `chatSystem/generation.py`:

```python
model="openai/gpt-oss-20b"
temperature=0.2
```

Lower temperatures produce more deterministic responses. Higher temperatures allow more variety.

## Troubleshooting

### `GROQ_API_KEY` is missing

Verify that:

- `.env` exists in the project root
- `GROQ_API_KEY` is written in the `.env` file
- The virtual environment is activated
- `python-dotenv` is installed

### Transcript is disabled or unavailable

The video may not provide English or Hindi transcript text. Try another public video or enable subtitles if you own the video.

### Model download is slow

The first run may download the Sentence Transformers embedding model. Later runs reuse the cached model.

### ChromaDB data appears stale

Generated vector data is stored in `YT_data/`. Delete that folder only when you want to regenerate local data for a fresh run:

```powershell
Remove-Item -Recurse -Force YT_data
```

Linux or macOS:

```bash
rm -rf YT_data
```

### Import or dependency errors

Recreate the environment and reinstall dependencies:

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

## Security

- `.env` is excluded from Git through `.gitignore`
- Generated vector data is excluded from Git
- Virtual environments are excluded from Git
- API keys should be rotated immediately if they have been committed or shared
- Do not place credentials directly in Python source files

## Limitations

- Runs as an interactive terminal application rather than a web interface
- Supports only English and Hindi transcript preference
- Retrieval uses only the latest loaded video's local vector store
- Answer quality depends on transcript availability and retrieval quality
- Some YouTube videos restrict or omit machine-readable transcripts
- Large transcripts require more time and storage

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make focused changes.
4. Test the command-line workflow.
5. Commit and open a pull request.

Please do not commit `.env`, API keys, virtual environments, or generated `YT_data` files.

## License

Add a license file, such as `LICENSE`, before relying on this project for external distribution. Without a license, the repository is not explicitly available for reuse under a public license.

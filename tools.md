# Tools and Technologies

This document explains the Python packages listed in `requirements.txt` and how they are used in the project.

## LangChain Framework

### langchain 1.4.6
The main LangChain framework for building applications around large language models. It provides abstractions for prompts, chat models, chains, tools, agents, retrieval, and document workflows.

### langchain-core 1.6.12
Provides LangChain's core interfaces and primitives, including runnable pipelines, messages, prompts, model interfaces, callbacks, and tool abstractions. It is the foundational layer used by specialized LangChain packages.

### langchain-classic 1.0.8
Contains legacy LangChain components that remain useful for established chains and patterns no longer located in the primary LangChain API. Use it when a project feature depends on these traditional APIs.

### langchain-community 0.4.2
Contains third-party integrations and community-maintained tools. It supplies connectors for document loaders, web sources, vector stores, and external services that are not part of the core LangChain package.

### langchain-text-splitters 1.2.0
Splits documents into smaller chunks for indexing and retrieval. Chunking is important because embedding models and language models have input-size limits, and smaller chunks produce more relevant retrieval results.

## Language Model Integrations

### langchain-groq 1.1.3
Integrates LangChain with Groq-hosted models. Groq can provide fast text generation and is used by exposing a Groq chat or completion model through LangChain interfaces.

### langchain-google-genai 4.4.2
Integrates LangChain with Google Generative AI models, including Gemini models. It supports chat generation and other model operations through LangChain.

### langchain-huggingface 1.2.3
Connects LangChain to Hugging Face models and services. It can run local or hosted models and embeddings through Hugging Face-compatible LangChain interfaces.

## Vector Storage and Document Processing

### langchain-chroma 1.2.0
Provides LangChain integration with Chroma. It adapts Chroma collections for use in retrieval chains and makes it possible to store embeddings and retrieve related document chunks.

### chromadb 1.5.9
A local vector database used to store document embeddings and metadata. It supports similarity search so that relevant context can be found for a user's question.

Typical RAG flow:

1. Load source documents.
2. Split them into chunks.
3. Generate embeddings for the chunks.
4. Store embeddings and metadata in Chroma.
5. Search for relevant chunks during a query.

### pypdf 7.2.0
Reads text and metadata from PDF files. It is used for loading PDF documents into LangChain document objects before splitting and embedding.

### wikipedia 1.4.0
Provides a Python client for retrieving encyclopedia articles and summaries from Wikipedia. It can be used as an external knowledge source or for ingestion and testing.

### beautifulsoup4 4.15.0
Parses HTML and XML documents. It is commonly used to extract readable content from web pages and remove scripts, styles, navigation, or other unwanted markup.

## Hugging Face, Transformers, and Local Models

### transformers 5.20.1
The Hugging Face library for loading and running pre-trained machine learning models. It supports many architectures for text generation, embeddings, classification, question answering, and other tasks.

### torch 2.14.1
PyTorch is the machine learning framework used to execute tensor operations and neural-network models. It provides CPU and accelerator-based computation and is used by Hugging Face models and sentence-transformer embeddings.

### huggingface-hub 1.33.0
Provides access to Hugging Face model and dataset repositories. It handles downloading model files, authenticating, uploading artifacts, and interacting with the Hugging Face Hub.

### sentence-transformers 6.1.0
Generates dense vector embeddings from sentences and documents. These embeddings represent text by meaning, enabling semantic similarity search and retrieval.

## Structured Data and Validation

### pydantic 2.14.4
Provides runtime data validation and typed data models using Python type annotations. It is used to define structured request, response, configuration, and model-output schemas, including validation and serialization.

## Web Interface

### streamlit 1.66.0
Builds the interactive browser-based application. It provides widgets, text and media display, file uploads, session state, layout, and a straightforward Python interface for launching the UI.

Typical Streamlit use cases in this project include:

- Input fields and buttons.
- PDF or text file uploads.
- Displaying generated answers.
- Showing source documents.
- Maintaining conversation or application state.

Run the app with:

```powershell
streamlit run app.py
```

## Configuration

### python-dotenv 1.2.4
Loads environment variables from a `.env` file. It is used to keep API keys and deployment-specific settings out of source code.

Example:

```env
GROQ_API_KEY=your_key_here
GOOGLE_API_KEY=your_key_here
HUGGINGFACEHUB_API_TOKEN=your_token_here
```

Load values in Python with:

```python
from dotenv import load_dotenv

load_dotenv()
```

Do not commit the `.env` file or real API keys to version control.

## Numerical and Machine Learning Utilities

### numpy 2.5.4
Provides efficient numerical arrays and mathematical operations. It underpins vector operations and is used by many packages in the embedding and machine learning stack.

### scikit-learn 1.9.1
Provides machine learning utilities and similarity algorithms. It can be used for nearest-neighbor search, preprocessing, clustering, classification, evaluation, and dimensionality reduction.

## Installation

Create a virtual environment and install all pinned dependencies:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

The exact versions are pinned in `requirements.txt` to improve repeatability. Upgrade packages deliberately and test the application after any dependency change.

## Web Integration

### FastAPI
FastAPI provides the server-side integration API. It reuses the existing transcript, chunking, embedding, retrieval, and answer-generation modules instead of duplicating the RAG workflow. API keys remain server-side.

### Uvicorn
Uvicorn is the ASGI server used to run FastAPI locally or in a deployment environment.

### React and Vite
React builds the interactive UI, while Vite provides the development server and production bundle.

### Tailwind CSS
Tailwind CSS supplies utility-based styling for the responsive SaaS layout.

### Axios
Axios communicates with FastAPI through a centralized API client and environment-based base URL.

### Lucide React
Lucide React provides lightweight, accessible SVG interface icons.

### React Markdown
React Markdown renders formatted text, lists, headings, and code returned in AI answers.

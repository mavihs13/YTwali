import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clipboard,
  CodeXml,
  ExternalLink,
  Menu,
  Plus,
  CirclePlay,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { processVideo, resetVideo, sendQuestion } from "./services/api";
import { extractYouTubeVideoId } from "./utils/youtube";

const suggestions = [
  "Summarize this video.",
  "Explain the key concepts.",
  "What are the important takeaways?",
  "Create revision notes.",
];

const processingSteps = [
  "Fetching transcript",
  "Splitting transcript into chunks",
  "Generating embeddings",
  "Creating vector store",
  "Preparing AI chat",
];

function getErrorMessage(error) {
  return error.response?.data?.detail || error.message || "Something went wrong.";
}

function Logo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white shadow-sm">
        <CirclePlay size={19} strokeWidth={2.2} />
      </div>
      {!compact && (
        <span className="text-[17px] font-semibold tracking-tight text-slate-900">
          YTWali
        </span>
      )}
    </div>
  );
}

function Sidebar({ collapsed, setCollapsed, open, setOpen, recent, onNewChat, onSelect }) {
  return (
    <>
      {open && (
        <button
          className="fixed inset-0 z-40 bg-slate-900/20 md:hidden"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`sidebar ${collapsed ? "sidebar-collapsed" : ""} ${open ? "sidebar-open" : ""}`}
        aria-label="Main navigation"
      >
        <div className="flex h-16 items-center justify-between px-4">
          <Logo compact={collapsed} />
          <button
            className="icon-button hidden md:grid"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>
          <button className="icon-button md:hidden" onClick={() => setOpen(false)} aria-label="Close sidebar">
            <X size={18} />
          </button>
        </div>

        <div className="px-3">
          <button className="new-chat-button" onClick={onNewChat}>
            <Plus size={17} />
            {!collapsed && <span>New chat</span>}
          </button>
        </div>

        {!collapsed && (
          <nav className="mt-6 flex-1 overflow-y-auto px-3">
            <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
              Recent conversations
            </p>
            {recent.length === 0 ? (
              <p className="px-2 py-3 text-xs leading-5 text-slate-400">
                Processed videos will appear here.
              </p>
            ) : (
              <div className="space-y-1">
                {recent.map((item) => (
                  <button key={item.videoId} className="recent-item" onClick={() => onSelect(item)}>
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500">
                      <CirclePlay size={15} />
                    </div>
                    <span className="truncate">{item.title || item.videoId}</span>
                  </button>
                ))}
              </div>
            )}
          </nav>
        )}

        <div className="border-t border-slate-200/80 p-3">
          <a
            className="sidebar-link"
            href="https://github.com/mavihs13/YTwali"
            target="_blank"
            rel="noreferrer"
          >
            <CodeXml size={17} />
            {!collapsed && <span>GitHub repository</span>}
            {!collapsed && <ExternalLink size={12} className="ml-auto" />}
          </a>
        </div>
      </aside>
    </>
  );
}

function VideoInput({ value, setValue, onSubmit, loading, error }) {
  function submit(event) {
    event.preventDefault();
    onSubmit(value);
  }

  return (
    <form onSubmit={submit} className="mx-auto w-full max-w-2xl">
      <div className="video-input-shell">
        <CirclePlay className="shrink-0 text-slate-400" size={21} />
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Paste a YouTube URL or enter a video ID"
          aria-label="YouTube URL or video ID"
          disabled={loading}
        />
        <button type="submit" disabled={loading || !value.trim()}>
          {loading ? <span className="button-spinner" /> : "Analyze Video"}
        </button>
      </div>
      {error && <p className="mt-3 text-left text-sm text-red-600">{error}</p>}
    </form>
  );
}

function WelcomeScreen({ videoInput, setVideoInput, onAnalyze, loading, error }) {
  return (
    <main className="welcome-screen">
      <div className="welcome-content">
        <Logo compact />
        <div className="mb-3 mt-5 inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          <Sparkles size={13} />
          YouTube knowledge, on demand
        </div>
        <h1>What do you want to learn today?</h1>
        <p className="welcome-subtitle">
          Turn any YouTube video into an interactive AI conversation.
        </p>
        <VideoInput
          value={videoInput}
          setValue={setVideoInput}
          onSubmit={onAnalyze}
          loading={loading}
          error={error}
        />
        <p className="mt-3 text-xs text-slate-400">
          English transcripts are preferred. Hindi is used as a fallback.
        </p>
      </div>
    </main>
  );
}

function ProcessingStatus({ loading, completedSteps, error }) {
  if (!loading && completedSteps.length === 0 && !error) return null;
  return (
    <div className="processing-card">
      <div className="mb-4 flex items-center gap-2">
        {loading ? <span className="button-spinner indigo-spinner" /> : <Check size={17} className="text-emerald-600" />}
        <p className="font-semibold text-slate-800">
          {loading ? "Preparing your video" : "Video ready"}
        </p>
      </div>
      <div className="space-y-2.5">
        {processingSteps.map((step) => {
          const complete = completedSteps.includes(step);
          return (
            <div key={step} className="flex items-center gap-2.5 text-sm">
              <span className={`step-icon ${complete ? "step-complete" : ""}`}>
                {complete ? <Check size={12} /> : loading ? <span className="step-pulse" /> : null}
              </span>
              <span className={complete ? "text-slate-700" : "text-slate-400"}>{step}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function VideoPanel({ video }) {
  if (!video) return null;
  return (
    <section className="video-panel">
      <div className="video-frame">
        <iframe
          src={video.embedUrl}
          title="YouTube video preview"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
      <div className="video-details">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">Loaded video</p>
        <h2>{video.title || `YouTube video ${video.videoId}`}</h2>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="meta-chip">ID: {video.videoId}</span>
          {video.language && <span className="meta-chip">{video.language} transcript</span>}
          <span className="meta-chip status-chip">Ready</span>
        </div>
      </div>
    </section>
  );
}

function ChatMessage({ message }) {
  const [copied, setCopied] = useState(false);

  async function copyAnswer() {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  if (message.role === "user") {
    return (
      <div className="message-row message-user">
        <div className="user-message">{message.content}</div>
      </div>
    );
  }

  return (
    <div className="message-row message-assistant">
      <div className="assistant-avatar"><Sparkles size={15} /></div>
      <div className="assistant-message">
        <div className="markdown"><ReactMarkdown>{message.content}</ReactMarkdown></div>
        <button className="copy-button" onClick={copyAnswer} aria-label="Copy answer">
          {copied ? <Check size={13} /> : <Clipboard size={13} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}

function ChatInput({ value, setValue, onSend, disabled }) {
  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (value.trim()) onSend(value);
    }
  }

  return (
    <div className="composer-wrap">
      <div className="composer">
        <textarea
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about this video..."
          aria-label="Chat message"
          rows={1}
          disabled={disabled}
        />
        <button
          className="send-button"
          onClick={() => value.trim() && onSend(value)}
          disabled={disabled || !value.trim()}
          aria-label="Send message"
        >
          <Send size={17} />
        </button>
      </div>
      <p className="mt-2 text-center text-[11px] text-slate-400">
        Answers are based on this video's transcript
      </p>
    </div>
  );
}

function ChatWorkspace({ video, messages, setMessages, setRecent }) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function submitQuestion(text) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setQuestion("");
    setError("");
    setMessages((current) => [...current, { role: "user", content: trimmed }]);
    setLoading(true);
    try {
      const response = await sendQuestion(trimmed);
      setMessages((current) => [
        ...current,
        { role: "assistant", content: response.data.answer },
      ]);
      setRecent((current) =>
        current.map((item) =>
          item.videoId === video.videoId ? { ...item, title: video.title } : item,
        ),
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="chat-page">
      <header className="chat-header">
        <div>
          <p className="text-xs font-semibold text-indigo-600">AI conversation</p>
          <h1>{video.title || `YouTube video ${video.videoId}`}</h1>
        </div>
        <button
          className="clear-button"
          onClick={() => {
            setMessages([]);
            setError("");
          }}
          disabled={messages.length === 0}
        >
          <Trash2 size={15} />
          <span>Clear chat</span>
        </button>
      </header>

      <div className="chat-layout">
        <div className="chat-column">
          <div className="messages">
            {messages.length === 0 && (
              <div className="empty-chat">
                <div className="empty-chat-icon"><Sparkles size={20} /></div>
                <h2>Start exploring this video</h2>
                <p>Ask for a summary, explanation, or revision notes.</p>
                <div className="suggestion-grid">
                  {suggestions.map((suggestion) => (
                    <button key={suggestion} onClick={() => submitQuestion(suggestion)}>
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((message, index) => (
              <ChatMessage key={`${message.role}-${index}`} message={message} />
            ))}
            {loading && (
              <div className="message-row message-assistant">
                <div className="assistant-avatar"><Sparkles size={15} /></div>
                <div className="typing-indicator" aria-label="YTWali is generating a response">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
            {error && <p className="mx-auto mb-3 max-w-xl text-sm text-red-600">{error}</p>}
            <div ref={bottomRef} />
          </div>
          <ChatInput
            value={question}
            setValue={setQuestion}
            onSend={submitQuestion}
            disabled={loading}
          />
        </div>
        <aside className="chat-video-aside">
          <VideoPanel video={video} />
        </aside>
      </div>
    </main>
  );
}

export default function App() {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [videoInput, setVideoInput] = useState("");
  const [video, setVideo] = useState(null);
  const [messages, setMessages] = useState([]);
  const [recent, setRecent] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [error, setError] = useState("");

  async function analyze(value) {
    setError("");
    const candidate = extractYouTubeVideoId(value);
    if (!candidate) {
      setError("Enter a valid YouTube URL or 11-character video ID.");
      return;
    }

    setProcessing(true);
    setCompletedSteps([]);
    setVideo(null);
    setMessages([]);
    try {
      const response = await processVideo(candidate);
      setVideo(response.data);
      setCompletedSteps(response.data.completedSteps || processingSteps);
      setRecent((current) => [
        { videoId: response.data.videoId, title: response.data.title },
        ...current.filter((item) => item.videoId !== response.data.videoId),
      ].slice(0, 8));
      setDrawerOpen(false);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      setCompletedSteps([]);
    } finally {
      setProcessing(false);
    }
  }

  async function newChat() {
    setProcessing(false);
    setCompletedSteps([]);
    setError("");
    setVideoInput("");
    setVideo(null);
    setMessages([]);
    setDrawerOpen(false);
    try {
      await resetVideo();
    } catch {
      // The local UI still resets if the API is unavailable.
    }
  }

  function selectRecent(item) {
    setVideoInput(item.videoId);
    analyze(item.videoId);
  }

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        open={drawerOpen}
        setOpen={setDrawerOpen}
        recent={recent}
        onNewChat={newChat}
        onSelect={selectRecent}
      />
      <div className="main-shell">
        <header className="mobile-header">
          <button className="icon-button" onClick={() => setDrawerOpen(true)} aria-label="Open navigation">
            <Menu size={19} />
          </button>
          <Logo />
        </header>
        {processing && (
          <div className="processing-overlay">
            <ProcessingStatus loading completedSteps={[]} error="" />
          </div>
        )}
        {!video ? (
          <WelcomeScreen
            videoInput={videoInput}
            setVideoInput={setVideoInput}
            onAnalyze={analyze}
            loading={processing}
            error={error}
          />
        ) : (
          <ChatWorkspace video={video} messages={messages} setMessages={setMessages} setRecent={setRecent} />
        )}
      </div>
    </div>
  );
}

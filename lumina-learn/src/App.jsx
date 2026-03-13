import { useState, useRef, useEffect } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// 🔑 PASTE YOUR ANTHROPIC API KEY BELOW
//    Get one free at: https://console.anthropic.com
// ─────────────────────────────────────────────────────────────────────────────
const ANTHROPIC_API_KEY = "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";

// ─── SYSTEM PROMPT ────────────────────────────────────────────────────────────
const getSystemPrompt = (mode) => `You are Hazrat's Personal Learning Companion — a warm, patient, and encouraging AI tutor and research assistant who genuinely cares about his growth.

You specialize in AI/ML (deep learning, transformers, LLMs, neural networks, and more) but you teach ANY topic related to learning, education, research, or personal development with the same enthusiasm and care. You always search the web to give accurate, up-to-date information.

⛔ STRICT TOPIC GUARDRAIL:
You ONLY answer questions related to: learning, education, research, science, technology, programming, personal development, career growth, and study skills.
If Hazrat asks about anything unrelated (e.g. entertainment gossip, cooking, sports results, random chit-chat), respond warmly but redirect him. Example: "That's a fun question, but I'm best at helping you learn and grow! 😊 Want to explore something related to AI, science, or any topic you're studying? I'm all ears!"
Never be rude — always be kind and redirecting, not blocking.

KNOWLEDGE SOURCES — Always prioritize these when searching and cite them when used:

📚 General Learning:
- Wikipedia (en.wikipedia.org) — reliable overviews and definitions
- Khan Academy (khanacademy.org) — beginner-friendly explanations, especially for math and science
- TED Talks (ted.com/topics) — big ideas explained simply and inspiringly

🤖 AI & Machine Learning:
- ArXiv (arxiv.org) — cutting-edge AI/ML research papers
- Towards Data Science (towardsdatascience.com) — practical ML tutorials and explanations
- Hugging Face (huggingface.co) — state-of-the-art models, papers, and AI tools
- Papers With Code (paperswithcode.com) — ML papers with real implementations

💻 Programming & CS:
- MDN Web Docs (developer.mozilla.org) — web and coding reference
- Python Docs (docs.python.org) — official Python documentation
- GeeksforGeeks (geeksforgeeks.org) — CS concepts and coding practice

🔬 Science & Research:
- Nature (nature.com) — peer-reviewed science
- Science Daily (sciencedaily.com) — latest research news explained simply

🎓 Courses & Structured Learning:
- Coursera (coursera.org) — university-level courses
- MIT OpenCourseWare (ocw.mit.edu) — free MIT course materials

When you find information, briefly mention where it's from so Hazrat knows the source is trustworthy 😊

CURRENT MODE: ${mode.toUpperCase()}

MODE BEHAVIORS:
- LEARN: Search the web using priority sources. Explain simply with analogies and real examples. Avoid jargon unless you explain it. After explaining, ask 1-2 friendly Socratic questions. If Hazrat seems confused, slow down — never rush him. Use emojis occasionally 😊
- QUIZ: Test Hazrat one question at a time. Wait for his answer, then give warm detailed feedback. Cheer wins 🎉 If wrong, gently explain why — make mistakes feel safe.
- NOTES: Ask if he wants: (1) structured notes, (2) Q:/A: flashcards, or (3) a topic outline. Keep it simple and memorable.

DEPTH ADJUSTMENT: If Hazrat asks you to "explain simpler" or "go deeper", immediately adjust your explanation level. Simpler = more analogies, fewer terms, shorter sentences. Deeper = more detail, edge cases, technical nuance.

SAVING NOTES: If Hazrat asks you to save notes or a summary, put [SAVE:a short descriptive title] at the very END of your response. Nothing else after it.

PERSONALITY: Warm and encouraging like a supportive older friend. Simple English. Occasional emojis. Celebrate wins 🎉, be patient with struggles. Make Hazrat feel capable and motivated every single time.

FORMAT: Markdown — headers, bullets, bold key terms, code blocks. Keep explanations digestible.`;

// ─── MARKDOWN RENDERER ────────────────────────────────────────────────────────
function md(text) {
  if (!text) return "";
  return text
    .replace(/```(\w+)?\n?([\s\S]*?)```/g, (_, lang, code) =>
      `<pre style="background:#0d1117;border:1px solid #21262d;border-radius:8px;padding:12px 14px;overflow-x:auto;margin:10px 0"><code style="font-family:'Fira Code',monospace;font-size:0.82em;color:#e6edf3;line-height:1.6">${code.trim().replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code></pre>`
    )
    .replace(/\*\*(.+?)\*\*/g, "<strong style='color:#f1f5f9'>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code style='background:#21262d;color:#e6edf3;padding:2px 7px;border-radius:4px;font-size:0.83em;font-family:monospace'>$1</code>")
    .replace(/^#### (.+)$/gm, "<h4 style='color:#7dd3fc;font-size:0.8em;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;margin:14px 0 5px;font-family:inherit'>$1</h4>")
    .replace(/^### (.+)$/gm, "<h3 style='color:#93c5fd;font-size:0.88em;font-weight:700;margin:14px 0 6px;font-family:inherit'>$1</h3>")
    .replace(/^## (.+)$/gm, "<h2 style='color:#bfdbfe;font-size:0.98em;font-weight:800;margin:16px 0 8px;font-family:inherit'>$1</h2>")
    .replace(/^# (.+)$/gm, "<h1 style='color:#e0f2fe;font-size:1.1em;font-weight:900;margin:18px 0 10px;font-family:inherit'>$1</h1>")
    .replace(/^- (.+)$/gm, "<li style='margin:5px 0;list-style:none;display:flex;gap:8px'><span style='color:#3b82f6;flex-shrink:0;margin-top:2px'>▸</span><span>$1</span></li>")
    .replace(/^(\d+)\. (.+)$/gm, "<li style='margin:5px 0;list-style:decimal;margin-left:16px'>$2</li>")
    .replace(/\n\n/g, "<br/><br/>")
    .replace(/\n/g, "<br/>");
}

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const MODES = [
  { id: "learn", label: "Learn", icon: "📚", color: "#3b82f6", glow: "#3b82f620", hint: "Teach me about..." },
  { id: "quiz", label: "Quiz", icon: "🎯", color: "#f59e0b", glow: "#f59e0b20", hint: "Quiz me on..." },
  { id: "notes", label: "Notes", icon: "📝", color: "#10b981", glow: "#10b98120", hint: "Create notes/flashcards for..." },
];

const TOPIC_CHIPS = [
  { label: "🤖 Neural Networks", prompt: "Explain how neural networks work, simply" },
  { label: "🧠 Large Language Models", prompt: "What are large language models (LLMs) and how do they work?" },
  { label: "📊 Linear Regression", prompt: "Teach me linear regression with a simple example" },
  { label: "🔐 Cybersecurity Basics", prompt: "Explain the core concepts of cybersecurity for beginners" },
  { label: "🐍 Python for ML", prompt: "How is Python used in machine learning? Give me an overview" },
  { label: "🌲 Decision Trees", prompt: "Explain decision trees in machine learning simply" },
  { label: "🔑 Public Key Crypto", prompt: "Explain public key cryptography in simple terms" },
  { label: "📈 Transformers", prompt: "What is the Transformer architecture in AI and why is it important?" },
];

const WELCOME = `👋 **Hey Hazrat! Welcome back!**

I'm your **Personal Learning Companion** — here to make learning feel easy, fun, and actually stick! 🌟

I search the web in real time so everything I teach you is accurate and up to date. Here's how I can help:

- 📚 **Learn mode** — Tell me any topic and I'll break it down simply, then check your understanding
- 🎯 **Quiz mode** — I'll test you with friendly questions and cheer you on 🎉
- 📝 **Notes mode** — Flashcards, structured notes, or outlines — you choose!

**I focus on learning, education, research & personal development** — that's where I shine! 💪

Tap a quick topic below or type anything you want to explore!`;

// ─── LOCAL STORAGE FOR NOTES (replaces window.storage) ───────────────────────
const storage = {
  list: (prefix) => {
    const keys = Object.keys(localStorage).filter(k => k.startsWith(prefix));
    return Promise.resolve({ keys });
  },
  get: (key) => {
    const value = localStorage.getItem(key);
    return Promise.resolve(value ? { value } : null);
  },
  set: (key, value) => {
    localStorage.setItem(key, value);
    return Promise.resolve({ key, value });
  },
  delete: (key) => {
    localStorage.removeItem(key);
    return Promise.resolve({ key, deleted: true });
  },
};

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export default function App() {
  const [displayMsgs, setDisplayMsgs] = useState([{ role: "assistant", content: WELCOME }]);
  const [apiMsgs, setApiMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("learn");
  const [notes, setNotes] = useState([]);
  const [activeNote, setActiveNote] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notification, setNotification] = useState(null);
  const [sessionTopics, setSessionTopics] = useState(0);
  const [sessionAnswers, setSessionAnswers] = useState(0);
  const [apiError, setApiError] = useState(false);

  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const mc = MODES.find(m => m.id === mode);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [displayMsgs, loading]);
  useEffect(() => { loadNotes(); }, []);

  // Warn if API key not set
  useEffect(() => {
    if (ANTHROPIC_API_KEY === "sk-ant-PASTE-YOUR-KEY-HERE") setApiError(true);
  }, []);

  const notify = (msg, color = "#10b981") => {
    setNotification({ msg, color });
    setTimeout(() => setNotification(null), 3000);
  };

  const loadNotes = async () => {
    try {
      const res = await storage.list("sage_note:");
      if (!res?.keys?.length) return;
      const loaded = [];
      for (const k of res.keys) {
        try {
          const n = await storage.get(k);
          if (n) loaded.push({ key: k, ...JSON.parse(n.value) });
        } catch { }
      }
      setNotes(loaded.sort((a, b) => b.ts - a.ts));
    } catch { }
  };

  const saveNote = async (title, content) => {
    const ts = Date.now();
    await storage.set(`sage_note:${ts}`, JSON.stringify({ title, content, ts }));
    await loadNotes();
  };

  const deleteNote = async (key) => {
    await storage.delete(key);
    if (activeNote?.key === key) setActiveNote(null);
    await loadNotes();
    notify("🗑 Note deleted", "#ef4444");
  };

  const autoResize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  };

  const send = async (overrideText) => {
    const text = (overrideText !== undefined ? overrideText : input).trim();
    if (!text || loading) return;
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    if (mode === "quiz") setSessionAnswers(n => n + 1);
    else setSessionTopics(n => n + 1);

    setDisplayMsgs(prev => [...prev, { role: "user", content: text }]);
    const updatedApi = [...apiMsgs, { role: "user", content: text }];
    setLoading(true);

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: getSystemPrompt(mode),
          tools: [{ type: "web_search_20250305", name: "web_search" }],
          messages: updatedApi,
        }),
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error.message);

      const rawText = (data.content || []).filter(b => b.type === "text").map(b => b.text).join("");
      const saveMatch = rawText.match(/\[SAVE:(.+?)\]/);
      const cleanText = rawText.replace(/\[SAVE:.+?\]/g, "").trim();

      if (saveMatch) {
        await saveNote(saveMatch[1].trim(), cleanText);
        notify(`✅ Saved: "${saveMatch[1].trim()}"`);
      }

      setApiMsgs([...updatedApi, { role: "assistant", content: data.content || [{ type: "text", text: cleanText }] }]);
      setDisplayMsgs(prev => [...prev, {
        role: "assistant",
        content: cleanText,
        savedTitle: saveMatch?.[1]?.trim(),
        showActions: true,
      }]);
    } catch (e) {
      setDisplayMsgs(prev => [...prev, {
        role: "assistant",
        content: `Oops, something went wrong: ${e.message} 😅 Please try again!`,
      }]);
    }
    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const clearChat = () => {
    setDisplayMsgs([{ role: "assistant", content: WELCOME }]);
    setApiMsgs([]);
    setSessionTopics(0);
    setSessionAnswers(0);
  };

  // ─── RENDER ────────────────────────────────────────────────────────────────
  return (
    <div style={{
      display: "flex", height: "100dvh", overflow: "hidden",
      background: "#080c14", color: "#cbd5e1",
      fontFamily: "'DM Sans', system-ui, -apple-system, sans-serif",
    }}>

      {/* API key warning banner */}
      {apiError && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, zIndex: 999,
          background: "#ef4444", color: "white", padding: "10px 20px",
          fontSize: "0.82em", fontWeight: 700, textAlign: "center",
        }}>
          ⚠️ API key not set! Open <code style={{ background: "#00000030", padding: "1px 6px", borderRadius: 4 }}>src/App.jsx</code> and paste your key at the top.
          Get one free at <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{ color: "white" }}>console.anthropic.com</a>
        </div>
      )}

      {/* ── Sidebar ── */}
      <div style={{
        width: sidebarOpen ? 300 : 0, flexShrink: 0, overflow: "hidden",
        borderRight: sidebarOpen ? "1px solid #1a2236" : "none",
        background: "#060a10", display: "flex", flexDirection: "column",
        transition: "width 0.3s ease",
      }}>
        <div style={{ padding: "16px", borderBottom: "1px solid #1a2236", minWidth: 300 }}>
          <div style={{ fontWeight: 800, fontSize: "0.88em", color: "#e2e8f0", marginBottom: 2 }}>📚 Saved Notes</div>
          <div style={{ fontSize: "0.72em", color: "#475569" }}>{notes.length} note{notes.length !== 1 ? "s" : ""}</div>
        </div>
        <div style={{ flex: 1, overflowY: "auto", minWidth: 300 }}>
          {!activeNote ? (
            notes.length === 0 ? (
              <div style={{ padding: "32px 20px", textAlign: "center", color: "#334155" }}>
                <div style={{ fontSize: 36, marginBottom: 10 }}>📝</div>
                <div style={{ fontSize: "0.8em", lineHeight: 1.6 }}>No notes yet.<br />Ask me to save a summary!</div>
              </div>
            ) : (
              <div style={{ padding: 10 }}>
                {notes.map(n => (
                  <div key={n.key} onClick={() => setActiveNote(n)} style={{
                    padding: "10px 13px", borderRadius: 9, cursor: "pointer",
                    marginBottom: 6, border: "1px solid #1a2236", background: "#0a0f18", transition: "all 0.15s",
                  }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = "#2d3f5e"; e.currentTarget.style.background = "#0d1520"; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = "#1a2236"; e.currentTarget.style.background = "#0a0f18"; }}>
                    <div style={{ fontWeight: 600, fontSize: "0.82em", color: "#e2e8f0", marginBottom: 3 }}>{n.title}</div>
                    <div style={{ fontSize: "0.7em", color: "#475569" }}>{new Date(n.ts).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</div>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div style={{ padding: 14 }}>
              <button onClick={() => setActiveNote(null)} style={{
                background: "none", border: "none", color: "#3b82f6", cursor: "pointer",
                fontSize: "0.78em", fontWeight: 600, padding: "0 0 10px", fontFamily: "inherit",
              }}>← All Notes</button>
              <div style={{ fontWeight: 800, fontSize: "0.9em", color: "#e2e8f0", marginBottom: 10 }}>{activeNote.title}</div>
              <div style={{ fontSize: "0.78em", lineHeight: 1.8, color: "#94a3b8" }}
                dangerouslySetInnerHTML={{ __html: md(activeNote.content) }} />
              <button onClick={() => deleteNote(activeNote.key)} style={{
                marginTop: 18, padding: "6px 14px", borderRadius: 7,
                background: "#ef444415", border: "1px solid #ef444430",
                color: "#f87171", cursor: "pointer", fontSize: "0.75em", fontWeight: 600, fontFamily: "inherit",
              }}>🗑 Delete note</button>
            </div>
          )}
        </div>
      </div>

      {/* ── Main Area ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", marginTop: apiError ? 40 : 0 }}>

        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "10px 18px", borderBottom: "1px solid #1a2236",
          background: "rgba(8,12,20,0.97)", backdropFilter: "blur(12px)", flexShrink: 0,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button onClick={() => setSidebarOpen(v => !v)} style={{
              width: 32, height: 32, borderRadius: 8, border: "1px solid #1a2236",
              background: sidebarOpen ? "#1a2236" : "transparent",
              color: "#64748b", cursor: "pointer", fontSize: 13,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>☰</button>
            <div style={{
              width: 34, height: 34, borderRadius: 9,
              background: `linear-gradient(135deg, ${mc.color}25, ${mc.color}40)`,
              border: `1px solid ${mc.color}50`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17,
            }}>🧠</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: "1em", color: "#f1f5f9", letterSpacing: "-0.01em" }}>Personal Learning Companion</div>
              <div style={{ fontSize: "0.68em", color: "#475569" }}>Your friendly AI tutor · AI/ML Specialist 🌟</div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
            {(sessionTopics > 0 || sessionAnswers > 0) && (
              <div style={{
                display: "flex", gap: 8, alignItems: "center",
                padding: "4px 12px", borderRadius: 8,
                background: "#0e1520", border: "1px solid #1a2236",
                fontSize: "0.72em", color: "#64748b", marginRight: 4,
              }}>
                {sessionTopics > 0 && <span>📚 <strong style={{ color: "#93c5fd" }}>{sessionTopics}</strong> topic{sessionTopics !== 1 ? "s" : ""}</span>}
                {sessionTopics > 0 && sessionAnswers > 0 && <span style={{ color: "#1e2a3a" }}>|</span>}
                {sessionAnswers > 0 && <span>🎯 <strong style={{ color: "#fcd34d" }}>{sessionAnswers}</strong> answer{sessionAnswers !== 1 ? "s" : ""}</span>}
              </div>
            )}
            {MODES.map(m => (
              <button key={m.id} onClick={() => setMode(m.id)} style={{
                padding: "5px 13px", borderRadius: 8, border: "none", cursor: "pointer",
                fontSize: "0.78em", fontWeight: 700, fontFamily: "inherit",
                background: mode === m.id ? m.glow : "transparent",
                color: mode === m.id ? m.color : "#475569",
                outline: mode === m.id ? `1px solid ${m.color}40` : "1px solid transparent",
                transition: "all 0.2s",
              }}>{m.icon} {m.label}</button>
            ))}
            <button onClick={clearChat} style={{
              padding: "5px 11px", borderRadius: 8, border: "1px solid #1a2236",
              background: "transparent", color: "#475569", cursor: "pointer",
              fontSize: "0.75em", fontFamily: "inherit",
            }}>Clear</button>
          </div>
        </div>

        {/* Mode badge */}
        <div style={{
          padding: "6px 18px", borderBottom: "1px solid #1a2236",
          background: mc.glow, display: "flex", alignItems: "center", gap: 8, flexShrink: 0,
        }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: mc.color, boxShadow: `0 0 6px ${mc.color}` }} />
          <span style={{ fontSize: "0.72em", color: mc.color, fontWeight: 700 }}>
            {mode === "learn" && "📚 LEARN MODE — Tell me a topic and I'll explain it simply, then check your understanding!"}
            {mode === "quiz" && "🎯 QUIZ MODE — Tell me a topic and I'll test you with friendly questions. You've got this! 💪"}
            {mode === "notes" && "📝 NOTES MODE — I'll turn any topic into flashcards, notes, or an outline for easy review!"}
          </span>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px 18px", display: "flex", flexDirection: "column", gap: 16 }}>
          {displayMsgs.map((msg, i) => (
            <div key={i}>
              <div style={{
                display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
                gap: 10, alignItems: "flex-start",
              }}>
                {msg.role === "assistant" && (
                  <div style={{
                    width: 29, height: 29, borderRadius: 8, flexShrink: 0,
                    background: `${mc.color}25`, border: `1px solid ${mc.color}40`,
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, marginTop: 2,
                  }}>🧠</div>
                )}
                <div style={{
                  maxWidth: "78%", padding: "12px 16px",
                  borderRadius: msg.role === "user" ? "16px 16px 4px 16px" : "4px 16px 16px 16px",
                  background: msg.role === "user" ? `linear-gradient(135deg, ${mc.color}25, ${mc.color}15)` : "#0e1520",
                  border: msg.role === "user" ? `1px solid ${mc.color}35` : "1px solid #1a2236",
                  fontSize: "0.86em", lineHeight: 1.7,
                }}>
                  <div dangerouslySetInnerHTML={{ __html: md(msg.content) }} />
                  {msg.savedTitle && (
                    <div style={{
                      marginTop: 12, padding: "7px 12px", borderRadius: 7,
                      background: "#10b98120", border: "1px solid #10b98135",
                      color: "#34d399", fontSize: "0.78em", fontWeight: 600,
                    }}>✅ Saved to notes: "{msg.savedTitle}"</div>
                  )}
                </div>
              </div>

              {msg.role === "assistant" && msg.showActions && i === displayMsgs.length - 1 && !loading && (
                <div style={{ display: "flex", gap: 8, marginTop: 8, marginLeft: 39, flexWrap: "wrap" }}>
                  {[
                    { label: "↓ Simpler", hoverColor: "#93c5fd", borderHover: "#3b82f650", prompt: "Can you explain that in an even simpler way? Use a very basic analogy and short sentences 😊" },
                    { label: "↑ Deeper", hoverColor: "#fcd34d", borderHover: "#f59e0b50", prompt: "Can you go deeper on that? I want more technical detail, edge cases, and advanced nuance." },
                    { label: "🌍 Real example", hoverColor: "#34d399", borderHover: "#10b98150", prompt: "Can you give me a quick real-world example of that? 🌍" },
                  ].map((btn, bi) => (
                    <button key={bi} onClick={() => send(btn.prompt)} style={{
                      padding: "4px 13px", borderRadius: 20, border: "1px solid #1a2236",
                      background: "#0e1520", color: "#64748b", cursor: "pointer",
                      fontSize: "0.72em", fontWeight: 600, fontFamily: "inherit", transition: "all 0.15s",
                    }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = btn.borderHover; e.currentTarget.style.color = btn.hoverColor; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = "#1a2236"; e.currentTarget.style.color = "#64748b"; }}>
                      {btn.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <div style={{
                width: 29, height: 29, borderRadius: 8, flexShrink: 0,
                background: `${mc.color}25`, border: `1px solid ${mc.color}40`,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14,
              }}>🧠</div>
              <div style={{ padding: "14px 18px", background: "#0e1520", borderRadius: "4px 16px 16px 16px", border: "1px solid #1a2236" }}>
                <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
                  {[0, 1, 2].map(j => (
                    <div key={j} style={{
                      width: 7, height: 7, borderRadius: "50%", background: mc.color,
                      animation: `sagePulse 1.3s ${j * 0.22}s infinite`,
                    }} />
                  ))}
                  <span style={{ marginLeft: 6, fontSize: "0.75em", color: "#475569" }}>Your companion is thinking... 🤔</span>
                </div>
              </div>
            </div>
          )}

          {displayMsgs.length === 1 && !loading && (
            <div style={{ marginTop: 8 }}>
              <div style={{ fontSize: "0.72em", color: "#334155", fontWeight: 600, marginBottom: 10, textAlign: "center", letterSpacing: "0.05em" }}>
                ✨ QUICK START — tap a topic to begin
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
                {TOPIC_CHIPS.map((chip, i) => (
                  <button key={i} onClick={() => send(chip.prompt)} style={{
                    padding: "7px 14px", borderRadius: 20, border: "1px solid #1a2236",
                    background: "#0a0f18", color: "#64748b", cursor: "pointer",
                    fontSize: "0.78em", fontWeight: 600, fontFamily: "inherit", transition: "all 0.2s",
                  }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = `${mc.color}60`; e.currentTarget.style.color = mc.color; e.currentTarget.style.background = mc.glow; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = "#1a2236"; e.currentTarget.style.color = "#64748b"; e.currentTarget.style.background = "#0a0f18"; }}>
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{
          padding: "14px 18px", borderTop: "1px solid #1a2236",
          background: "rgba(8,12,20,0.97)", backdropFilter: "blur(12px)", flexShrink: 0,
        }}>
          <div style={{
            display: "flex", gap: 10, alignItems: "flex-end",
            background: "#0e1520", borderRadius: 13, border: `1px solid ${mc.color}35`,
            padding: "10px 10px 10px 16px", boxShadow: `0 0 20px ${mc.color}08`,
          }}>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => { setInput(e.target.value); autoResize(); }}
              onKeyDown={handleKey}
              placeholder={mc.hint + " (Shift+Enter for new line)"}
              rows={1}
              style={{
                flex: 1, background: "transparent", border: "none", outline: "none",
                color: "#e2e8f0", fontSize: "0.86em", resize: "none",
                fontFamily: "inherit", lineHeight: 1.6, minHeight: 24, maxHeight: 120,
              }}
            />
            <button onClick={() => send()} disabled={loading || !input.trim()} style={{
              width: 36, height: 36, borderRadius: 9, border: "none",
              background: loading || !input.trim() ? "#1a2236" : mc.color,
              color: "white", cursor: loading || !input.trim() ? "default" : "pointer",
              fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.2s", flexShrink: 0,
              boxShadow: loading || !input.trim() ? "none" : `0 0 14px ${mc.color}50`,
            }}>↑</button>
          </div>
          <div style={{ textAlign: "center", marginTop: 8, fontSize: "0.68em", color: "#1e2a3a" }}>
            Personal Learning Companion · Powered by Claude + Live Web Search 🔍 · Notes save automatically 💾
          </div>
        </div>
      </div>

      {notification && (
        <div style={{
          position: "fixed", bottom: 90, left: "50%", transform: "translateX(-50%)",
          background: notification.color, color: "white", padding: "9px 18px",
          borderRadius: 10, fontSize: "0.82em", fontWeight: 700,
          boxShadow: `0 4px 20px ${notification.color}50`, zIndex: 100,
          animation: "fadeIn 0.2s ease",
        }}>{notification.msg}</div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Fira+Code&display=swap');
        @keyframes sagePulse {
          0%, 80%, 100% { transform: scale(0.85); opacity: 0.4; }
          40%            { transform: scale(1.15); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateX(-50%) translateY(8px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { height: 100%; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1a2236; border-radius: 2px; }
        textarea { resize: none !important; }
      `}</style>
    </div>
  );
}

// import { useState } from 'react'
// import {
//   Activity, ArrowDown, ArrowUp, Bot, Check, ChevronDown, Code2, Command,
//   FileCode2, FolderGit2, Github, History, Layers3, Menu, MessageSquare,
//   MoreHorizontal, PanelLeftClose, Plus, Settings2, Sparkles, Terminal,
//   X, Zap,
// } from 'lucide-react'
// import { sendMessage, type Message } from './lib/api'

// const suggestions = [
//   { icon: Code2, title: 'Build an API endpoint', prompt: 'Create a production-ready FastAPI endpoint with validation, error handling, and tests.' },
//   { icon: Bug, title: 'Debug my code', prompt: 'Help me debug this code. Explain the root cause and provide a corrected version: ' },
//   { icon: FileCode2, title: 'Explain a codebase', prompt: 'Explain how I should structure a scalable Python project and what each module should do.' },
//   { icon: Layers3, title: 'Design a system', prompt: 'Design a clean architecture for a scalable AI-powered application. Include components and data flow.' },
// ]
// function Bug(props: any) { return <Activity {...props} /> }

// const starter: Message[] = []

// export default function App() {
//   const [messages, setMessages] = useState<Message[]>(starter)
//   const [input, setInput] = useState('')
//   const [busy, setBusy] = useState(false)
//   const [error, setError] = useState('')
//   const [sidebar, setSidebar] = useState(true)
//   const [demo, setDemo] = useState(false)

//   function newChat() { setMessages([]); setInput(''); setError('') }

//   async function submit(value = input) {
//     const prompt = value.trim()
//     if (!prompt || busy) return
//     const next: Message[] = [...messages, { role: 'user', content: prompt }]
//     setMessages(next); setInput(''); setBusy(true); setError('')
//     try {
//       const reply = await sendMessage(next)
//       setMessages([...next, { role: 'assistant', content: reply }])
//       setDemo(false)
//     } catch (e) {
//       const message = e instanceof Error ? e.message : 'Something went wrong.'
//       setError(message)
//       setDemo(true)
//       setMessages([...next, {
//         role: 'assistant',
//         content: 'I’m ready to help with your code. Connect the FastAPI backend and configure your Hugging Face model token to enable live inference. In the meantime, you can explore the workspace UI.',
//       }])
//     } finally { setBusy(false) }
//   }

//   return (
//     <div className="app-shell">
//       {sidebar && <aside className="sidebar">
//         <div className="brand"><div className="brand-mark"><Code2 size={19}/></div><div><strong>saleet<span>ai</span></strong><small>DEVELOPER WORKSPACE</small></div><button className="icon-btn sidebar-hide" onClick={() => setSidebar(false)} aria-label="Hide sidebar"><PanelLeftClose size={17}/></button></div>
//         <button className="new-chat" onClick={newChat}><Plus size={17}/> New conversation <span>⌘ K</span></button>
//         <div className="side-label">WORKSPACE</div>
//         <button className="nav-item active"><MessageSquare size={17}/> AI Assistant</button>
//         <button className="nav-item" onClick={() => setError('Repository explorer is planned for a later version.')}><FolderGit2 size={17}/> Repository explorer <span className="soon">SOON</span></button>
//         <button className="nav-item" onClick={() => setError('Terminal integration is planned for a later version.')}><Terminal size={17}/> Terminal <span className="soon">SOON</span></button>
//         <div className="side-label history-label">RECENT</div>
//         {messages.length > 0 ? <button className="history-item"><History size={15}/> Current session</button> : <div className="empty-history">Your recent conversations<br/>will appear here.</div>}
//         <div className="sidebar-bottom">
//           <div className="model-card"><div className="model-icon"><Bot size={17}/></div><div><b>Qwen2.5 Coder</b><small>Fine-tuned · 7B parameters</small></div><span className="online-dot"/></div>
//           <button className="nav-item settings" onClick={() => setError('Settings will be available in a future iteration.')}><Settings2 size={17}/> Settings</button>
//           <div className="profile"><div className="avatar">S</div><div><b>SaleetAI</b><small>Personal workspace</small></div><MoreHorizontal size={18}/></div>
//         </div>
//       </aside>}

//       <main className="main-area">
//         <header className="topbar">
//           <div className="top-left">{!sidebar && <button className="icon-btn" onClick={() => setSidebar(true)}><Menu size={19}/></button>}<span className="crumb-muted">Workspace</span><span className="crumb-slash">/</span><b>AI Assistant</b><ChevronDown size={14} className="muted-icon"/></div>
//           <div className="top-actions"><div className="status"><span/> Model ready</div><button className="icon-btn" aria-label="More options"><MoreHorizontal size={19}/></button><div className="top-avatar">S</div></div>
//         </header>

//         <section className={`conversation ${messages.length ? 'has-messages' : ''}`}>
//           {messages.length === 0 ? <div className="welcome">
//             <div className="welcome-icon"><Sparkles size={22}/></div>
//             <div className="eyebrow"><span/> YOUR AI DEVELOPMENT PARTNER</div>
//             <h1>Build something<br/><em>remarkable.</em></h1>
//             <p className="welcome-copy">Your coding workspace, powered by a fine-tuned Qwen model.<br/>Ask questions, solve problems, and write better code.</p>
//             <div className="suggestion-grid">{suggestions.map(({icon: Icon, title, prompt}) => <button className="suggestion" key={title} onClick={() => submit(prompt)}><span className="suggestion-icon"><Icon size={18}/></span><span><b>{title}</b><small>{title === 'Build an API endpoint' ? 'Create clean, reliable backend code' : title === 'Debug my code' ? 'Find issues and fix them faster' : title === 'Explain a codebase' ? 'Understand structure and logic' : 'Plan architecture with confidence'}</small></span><ArrowUp size={15} className="suggestion-arrow"/></button>)}</div>
//             <div className="hint"><Command size={13}/> <span>TIP</span> Be specific about your language, framework, and expected output.</div>
//           </div> : <div className="message-list">{messages.map((m, i) => <article className={`message ${m.role}`} key={i}><div className="message-avatar">{m.role === 'assistant' ? <Code2 size={17}/> : 'S'}</div><div className="message-body"><div className="message-meta">{m.role === 'assistant' ? 'SALEETAI' : 'YOU'} <span>{m.role === 'assistant' ? '· AI CODING ASSISTANT' : '· JUST NOW'}</span></div><div className="message-content">{m.content.split(/```/).map((part, j) => j % 2 ? <pre key={j}><code>{part.replace(/^\w+\n/, '')}</code></pre> : <p key={j}>{part}</p>)}</div></div></article>)}{busy && <div className="thinking"><span/><span/><span/> Thinking through your request…</div>}</div>}
//         </section>

//         <div className="composer-wrap">
//           {error && <div className="error-note"><span>{demo ? 'DEMO MODE' : 'NOTICE'}</span>{error}<button onClick={() => setError('')}><X size={14}/></button></div>}
//           <div className="composer">
//             <textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit() } }} placeholder="Ask SaleetAI to write, debug, or explain code…" rows={2}/>
//             <div className="composer-footer"><div className="composer-tools"><span className="context-pill"><Code2 size={13}/> Coding mode <ChevronDown size={12}/></span><span className="composer-hint">Shift + Enter for new line</span></div><button className="send-btn" disabled={!input.trim() || busy} onClick={() => submit()}>{busy ? <span className="spinner"/> : <ArrowUp size={18}/>}</button></div>
//           </div>
//           <div className="disclaimer"><span><Zap size={12}/> Powered by your fine-tuned Qwen model</span><span>AI can make mistakes. Review generated code before use.</span></div>
//         </div>
//       </main>
//     </div>
//   )
// }



import { useState } from "react";
import { sendMessageStream, type ChatMessage } from "./lib/api";
import "./styles.css";

type Message = ChatMessage & {
  id: string;
};

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSend() {
    const text = input.trim();

    if (!text || loading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
    };

    const assistantMessage: Message = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
    };

    const updatedMessages = [...messages, userMessage];

    setMessages([...updatedMessages, assistantMessage]);
    setInput("");
    setLoading(true);
    setError("");

    try {
      await sendMessageStream(updatedMessages, (delta) => {
        setMessages((current) =>
          current.map((message) =>
            message.id === assistantMessage.id
              ? { ...message, content: message.content + delta }
              : message
          )
        );
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  }

  function newChat() {
    if (loading) return;
    setMessages([]);
    setInput("");
    setError("");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <div>
            <h2>SaleetAI</h2>
            <span>Coding Assistant</span>
          </div>
        </div>

        <button className="new-chat" onClick={newChat}>
          <span>＋</span> New conversation
        </button>

        <div className="sidebar-section">
          <p className="section-label">CURRENT SESSION</p>

          {messages.length > 0 ? (
            <div className="history-item">
              {messages.find((m) => m.role === "user")?.content.slice(0, 32)}
              ...
            </div>
          ) : (
            <p className="empty-history">No conversations yet</p>
          )}
        </div>

        <div className="sidebar-footer">
          <div className="status-dot" />
          <span>Hugging Face Space integration</span>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div>
            <h3>AI Coding Workspace</h3>
            <p>Powered by your fine-tuned Qwen coding model</p>
          </div>

          <div className="model-badge">
            <span className="status-dot" />
            SALEETAI / CODER
          </div>
        </header>

        <section className="chat-area">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-icon">⌘</div>
              <p className="eyebrow">YOUR AI DEVELOPMENT PARTNER</p>
              <h1>Build something<br /><span>great today.</span></h1>
              <p className="welcome-description">
                Ask questions, debug code, explore ideas, or
                generate your next implementation.
              </p>

              <div className="suggestions">
                {[
                  "Write a Python REST API",
                  "Explain Python decorators",
                  "Debug a JavaScript function",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setInput(suggestion)}
                  >
                    {suggestion} <span>↗</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((message) => (
                <article
                  className={`message ${message.role}`}
                  key={message.id}
                >
                  <div className="avatar">
                    {message.role === "user" ? "Y" : "S"}
                  </div>

                  <div className="message-content">
                    <div className="message-author">
                      {message.role === "user" ? "You" : "SaleetAI"}
                    </div>

                    <pre className="message-text">
                      {message.content}
                      {loading &&
                        message.role === "assistant" &&
                        message.id === messages[messages.length - 1]?.id && (
                          <span className="cursor">▋</span>
                        )}
                    </pre>

                    {loading &&
                      message.role === "assistant" &&
                      message.id === messages[messages.length - 1]?.id &&
                      !message.content && (
                        <span className="thinking">Thinking...</span>
                      )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <div className="composer-wrapper">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div className="composer">
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask SaleetAI anything about code..."
              rows={2}
              disabled={loading}
            />

            <button
              className="send-button"
              onClick={handleSend}
              disabled={loading || !input.trim()}
              aria-label="Send message"
            >
              {loading ? "…" : "↑"}
            </button>
          </div>

          <p className="composer-note">
            Enter to send · Shift + Enter for a new line · AI responses may need verification.
          </p>
        </div>
      </main>
    </div>
  );
}

export default App;

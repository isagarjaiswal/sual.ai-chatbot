import React, { useMemo, useRef, useEffect, useState } from "react";
import Message from "../Message/Message";
import TextInput from "../common/TextInput";
import Button from "../common/Button";

export default function ChatArea({
  currentSession,
  chats,
  loading,
  input,
  setInput,
  sendMessage,
  createNewChat,
  setSidebarOpen,
}) {
  const [error, setError] = useState(null);
  const messagesRef = useRef(null);

  // Validation rules
  const validate = (text) => {
    const t = (text || "").trim();
    if (!t) return "Message is required.";
    if (t.length < 2) return "Message must be at least 2 characters.";
    if (t.length > 2000) return "Message must be less than 2000 characters.";
    return null;
  };

  const canSend = useMemo(() => !validate(input), [input]);

  // scroll to bottom on chat update
  useEffect(() => {
    if (!messagesRef.current) return;
    messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [chats, currentSession, loading]);

  const onSend = async () => {
    const v = validate(input);
    setError(v);
    if (v) return;
    try {
      await sendMessage(input);
      setInput("");
      setError(null);
    } catch (err) {
      setError("Failed to send message. Try again.");
    }
  };

  return (
    <main className="chat-area" aria-live="polite">
      <button
        className="menu-btn"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open menu"
      >
        ☰
      </button>

      <div className="chat-header">
        <div className="header-left">
          <div>
            <strong>AI Chat Assistant</strong>
            <div className="subtext">HR Assistant</div>
          </div>
        </div>
        <button className="dashboard-btn" aria-label="Open dashboard">
          Dashboard
        </button>
      </div>

      <div
        className="messages"
        ref={messagesRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
      >
        {currentSession && chats[currentSession]?.length > 0 ? (
          chats[currentSession].map((msg) => (
            <Message key={msg.id || msg.question} msg={msg} />
          ))
        ) : (
          <p className="empty">
            {currentSession ? (
              <>
                No messages yet. <strong>Start typing...</strong>
              </>
            ) : (
              <>
                Select or create a chat with our{" "}
                <strong>HR AI Assistant</strong>.
              </>
            )}
          </p>
        )}

        {loading && (
          <div className="typing" role="status">
            Typing...
          </div>
        )}
      </div>

      <div className="input-bar" role="region" aria-label="Message composer">
        <TextInput
          id="chat-input"
          placeholder="Message HR Assistant..."
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (error) setError(null);
          }}
          onFocus={() => {
            if (!currentSession) {
              createNewChat();
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (input.trim()) {
                onSend(input);
                setInput("");
              }
            }
          }}
          aria-invalid={!!error}
          aria-describedby={error ? "chat-input-error" : undefined}
        />
        <Button
          onClick={() => {
            if (input.trim()) {
              onSend(input);
              setInput("");
            }
          }}
          disabled={!currentSession || !canSend || loading}
          aria-label="Send message"
        >
          ➤
        </Button>
      </div>

      {error && (
        <div
          id="chat-input-error"
          role="alert"
          style={{ color: "#b91c1c", padding: "6px 12px" }}
        >
          {error}
        </div>
      )}
    </main>
  );
}

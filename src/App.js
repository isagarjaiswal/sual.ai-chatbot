// ChatbotApp.jsx
import React, { useState, useEffect } from "react";
import "./App.css";

const GEMINI_API_KEY="AIzaSyA2jfjbgn86xRY3xfjG6yZPcsOM05tOaX8";

export default function ChatbotApp() {
  const [chats, setChats] = useState({});
  const [currentSession, setCurrentSession] = useState(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("chatSessions");
    if (saved) setChats(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("chatSessions", JSON.stringify(chats));
  }, [chats]);

  const createNewChat = () => {
    const id = Date.now().toString();
    setChats((prev) => ({ ...prev, [id]: [] }));
    setCurrentSession(id);
  };

  const deleteChat = (id) => {
    const updated = { ...chats };
    delete updated[id];
    setChats(updated);
    if (currentSession === id) setCurrentSession(null);
  };

  const sendMessage = async () => {
    if (!input.trim() || !currentSession) return;
    const question = input;
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: question }] }],
          }),
        }
      );

      const data = await res.json();
      const answer =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "Sorry, I couldn’t understand that.";

      setChats((prev) => ({
        ...prev,
        [currentSession]: [...(prev[currentSession] || []), { question, answer }],
      }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Filtered chat list
  const chatList = Object.keys(chats).filter((id) => {
    const firstQ = chats[id]?.[0]?.question || `Chat ${id}`;
    return firstQ.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="chat-container">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="logo">sual.ai</div>
        <input
          type="text"
          placeholder="Search conversations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search"
        />
        <div className="chat-list">
          {chatList.map((id) => {
            const msgs = chats[id] || [];
            const firstQ = msgs[0]?.question || `Chat ${id}`;
            return (
              <div
                key={id}
                className={`chat-item ${currentSession === id ? "active" : ""}`}
                onClick={() => setCurrentSession(id)}
              >
                <div className="chat-title">
                  {firstQ.length > 25 ? firstQ.slice(0, 25) + "..." : firstQ}
                </div>
                <div className="chat-meta">
                  {msgs.length} messages
                  <button
                    className="delete-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteChat(id);
                    }}
                  >
                    🗑
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <button className="new-chat-btn" onClick={createNewChat}>
          + New chat
        </button>
      </div>

      {/* Chat Area */}
      <div className="chat-area">
        {/* Header */}
        <div className="chat-header">
          <div>
            <strong>AI Chat Assistant</strong>
            <div className="subtext">HR Assistant</div>
          </div>
          <button className="dashboard-btn">Dashboard</button>
        </div>

        {/* Messages */}
        <div className="messages">
          {currentSession && chats[currentSession]?.length > 0 ? (
            chats[currentSession].map((msg, i) => (
              <div key={i}>
                <div className="msg user">{msg.question}</div>
                <div className="msg bot">{msg.answer}</div>
              </div>
            ))
          ) : (
            <p className="empty">
              {currentSession
                ? "No messages yet. Start typing..."
                : "Select or create a chat session."}
            </p>
          )}
          {loading && <div className="typing">Typing...</div>}
        </div>

        {/* Input */}
        <div className="input-bar">
          <input
            type="text"
            placeholder="Message HR Assistant..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            disabled={!currentSession}
          />
          <button onClick={sendMessage} disabled={!currentSession}>
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}

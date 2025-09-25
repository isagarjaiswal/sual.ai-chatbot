import React, { useState, useCallback } from "react";
import Sidebar from "../components/Sidebar/Sidebar";
import ChatArea from "../components/ChatArea/ChatArea";
import { sendToGemini } from "../utils/api";
import useLocalStorage from "../Hooks/useLocalStorage";

export default function ChatbotApp() {
  // Persisted chats map: { sessionId: [{ question, answer, status }] }
  const [chats, setChats] = useLocalStorage("chatSessions", {});
  const [currentSession, setCurrentSession] = useLocalStorage(
    "currentSession",
    null
  );
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // create new chat session with optional initial title
  const createNewChat = useCallback((initialQuestion = null) => {
    const id = Date.now().toString();
    setChats((prev) => ({ ...prev, [id]: [] }));
    setCurrentSession(id);
    setSidebarOpen(false);
    if (initialQuestion) {
      // optionally seed a first message
      const seeded = { question: initialQuestion, answer: null, status: "pending" };
      setChats((prev) => ({ ...prev, [id]: [seeded] }));
    }
  }, [setChats, setCurrentSession]);

  const deleteChat = useCallback(
    (id) => {
      const updated = { ...chats };
      delete updated[id];
      setChats(updated);
      if (currentSession === id) setCurrentSession(null);
    },
    [chats, setChats, currentSession, setCurrentSession]
  );

  // send message with optimistic UI, validation handled upstream
  const sendMessage = useCallback(
    async (text) => {
      if (!text || !currentSession) return;

      const question = text.trim();
      // Optimistic UI: add pending message
      setChats((prev) => {
        const prevList = prev[currentSession] || [];
        return {
          ...prev,
          [currentSession]: [
            ...prevList,
            { id: Date.now().toString(), question, answer: null, status: "pending" },
          ],
        };
      });

      setLoading(true);
      try {
        const answer = await sendToGemini(question);
        // Update last pending message
        setChats((prev) => {
          const list = [...(prev[currentSession] || [])];
          const idx = list.findIndex((m) => m.status === "pending" && m.answer === null);
          if (idx === -1) return prev;
          list[idx] = { ...list[idx], answer, status: "done" };
          return { ...prev, [currentSession]: list };
        });
      } catch (err) {
        // Mark last pending message as error
        setChats((prev) => {
          const list = [...(prev[currentSession] || [])];
          const idx = list.findIndex((m) => m.status === "pending" && m.answer === null);
          if (idx === -1) return prev;
          list[idx] = { ...list[idx], answer: `Error: ${err?.message || "Failed to get response"}`, status: "error" };
          return { ...prev, [currentSession]: list };
        });
        console.error("Send message failed:", err);
      } finally {
        setLoading(false);
      }
    },
    [currentSession, setChats]
  );

  // rename session helper (simple)
  const renameSession = (id, title) => {
    // store a session title as a synthetic first message if absent
    setChats((prev) => {
      const list = [...(prev[id] || [])];
      if (list.length === 0 && title) {
        list.unshift({ id: `meta-${Date.now()}`, question: title, answer: null, status: "meta" });
      } else if (list[0] && list[0].status === "meta") {
        list[0] = { ...list[0], question: title };
      }
      return { ...prev, [id]: list };
    });
  };

  return (
    <div className="chat-container" role="application" aria-label="AI Chat Assistant">
      <Sidebar
        chats={chats}
        currentSession={currentSession}
        setCurrentSession={(id) => {
          setCurrentSession(id);
          setSidebarOpen(false);
        }}
        deleteChat={deleteChat}
        createNewChat={createNewChat}
        search={search}
        setSearch={setSearch}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        renameSession={renameSession}
      />

      <ChatArea
        currentSession={currentSession}
        chats={chats}
        loading={loading}
        input={input}
        setInput={setInput}
        sendMessage={sendMessage}
        createNewChat={createNewChat}
        setSidebarOpen={setSidebarOpen}
      />
    </div>
  );
}

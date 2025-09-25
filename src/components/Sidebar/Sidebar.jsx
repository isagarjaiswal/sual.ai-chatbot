import React from "react";
import PropTypes from "prop-types";
import TextInput from "../common/TextInput";

export default function Sidebar({
  chats,
  currentSession,
  setCurrentSession,
  deleteChat,
  createNewChat,
  search,
  setSearch,
  sidebarOpen,
  setSidebarOpen,
  renameSession,
}) {
  const chatList = Object.keys(chats).sort((a, b) => Number(b) - Number(a));

  const filtered = chatList.filter((id) => {
    const firstQ = (chats[id]?.[0]?.question || "").toString();
    return firstQ.toLowerCase().includes((search || "").toLowerCase());
  });

  return (
    <>
      <aside
        className={`sidebar ${sidebarOpen ? "open" : ""}`}
        aria-hidden={!sidebarOpen && window.innerWidth <= 768}
      >
        <div className="logo" aria-hidden>
          <img src="/2.svg" alt="Company logo" style={{ height: 80 }} />
        </div>

        <div style={{ padding: "0 12px 12px 12px" }}>
          <TextInput
            id="sidebar-search"
            placeholder="Search conversations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search conversations"
          />
        </div>

        <div className="chat-list" role="list" aria-label="Conversations">
          {filtered.length === 0 && (
            <div className="chat-item empty">
              No conversations yet. Start a new chat.
            </div>
          )}

          {filtered.map((id) => (
            <div
              key={id}
              role="listitem"
              className={`chat-item ${currentSession === id ? "active" : ""}`}
              onClick={() => setCurrentSession(id)}
              onKeyDown={(e) => e.key === "Enter" && setCurrentSession(id)}
              tabIndex={0}
            >
              <div className="chat-title">
                {chats[id]?.[0]?.question || "New Chat"}
              </div>

              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <button
                  className="delete-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteChat(id);
                  }}
                  aria-label={`Delete conversation ${id}`}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>

        <div style={{ padding: 12 }}>
          <button className="new-chat-btn" onClick={() => createNewChat()}>
            + New chat
          </button>
        </div>
      </aside>

      {/* mobile overlay */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
}

Sidebar.propTypes = {
  chats: PropTypes.object.isRequired,
  currentSession: PropTypes.string,
  setCurrentSession: PropTypes.func.isRequired,
  deleteChat: PropTypes.func.isRequired,
  createNewChat: PropTypes.func.isRequired,
  search: PropTypes.string,
  setSearch: PropTypes.func.isRequired,
  sidebarOpen: PropTypes.bool,
  setSidebarOpen: PropTypes.func.isRequired,
  renameSession: PropTypes.func,
};

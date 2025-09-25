import React from "react";
import ReactMarkdown from "react-markdown";
import PropTypes from "prop-types";

export default function Message({ msg }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div className="msg user" role="article" aria-label="User message">
        {msg.question}
      </div>

      {msg.answer && (
        <div
          className={`msg bot ${msg.status === "error" ? "error" : ""}`}
          role="article"
          aria-label="Assistant message"
        >
          {msg.status === "error" && <strong>There was an error:</strong>}
          {msg.answer && <ReactMarkdown>{msg.answer}</ReactMarkdown>}
        </div>
      )}
    </div>
  );
}

Message.propTypes = {
  msg: PropTypes.shape({
    question: PropTypes.string.isRequired,
    answer: PropTypes.string,
    status: PropTypes.string,
  }).isRequired,
};

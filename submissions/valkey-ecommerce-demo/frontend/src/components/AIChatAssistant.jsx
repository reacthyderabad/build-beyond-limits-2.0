import React, { useState, useRef, useEffect } from "react";
import { useValkey } from "../context/ValkeyContext";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const QUICK_PROMPTS = [
  "Show me trending products",
  "Best budget smartphones",
  "Gift ideas under ₹5000",
  "What's in stock right now?",
  "Recommend earbuds",
];

export default function AIChatAssistant() {
  const { userId } = useValkey();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hi! I'm your AI shopping assistant powered by Breeth AI + Valkey. Ask me about products, deals, or anything in our store!",
      meta: null,
    },
  ]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState(null);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput("");
    setLoading(true);

    setMessages(prev => [...prev, { role: "user", content: msg }]);

    try {
      const res = await fetch(`${API}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, message: msg, userId }),
      });
      const data = await res.json();

      if (data.sessionId) setSessionId(data.sessionId);

      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: data.response || "Sorry, I encountered an issue.",
          products: data.products || [],
          followUp: data.followUp,
          meta: {
            intent: data.intent,
            valkeyOp: data.valkeyOp,
            storedIn: data.storedIn,
            breethMemory: data.breethMemory,
          },
        },
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        { role: "assistant", content: "I'm having trouble connecting to the backend. Make sure the backend is running on port 5000." },
      ]);
    }
    setLoading(false);
  };

  return (
    <>
      {/* Floating toggle button */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: "fixed",
          bottom: 80,
          right: 24,
          zIndex: 9997,
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "#fff",
          border: "none",
          borderRadius: "50%",
          width: 56,
          height: 56,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 4px 20px rgba(102,126,234,0.6)",
          transition: "all 0.2s",
          fontSize: 24,
        }}
        title="AI Shopping Assistant (Breeth AI + Valkey)"
      >
        <i className={open ? "ph ph-x" : "ph ph-robot"} />
      </button>

      {/* Chat panel */}
      {open && (
        <div style={{
          position: "fixed",
          bottom: 148,
          right: 24,
          zIndex: 9996,
          width: 380,
          height: 520,
          background: "#fff",
          borderRadius: 16,
          boxShadow: "0 10px 40px rgba(0,0,0,0.2)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          fontFamily: "'Segoe UI', system-ui, sans-serif",
        }}>
          {/* Header */}
          <div style={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "#fff",
            padding: "14px 18px",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}>
            <i className="ph ph-robot" style={{ fontSize: 22 }} />
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>AI Shopping Assistant</div>
              <div style={{ fontSize: 10, opacity: 0.8 }}>Powered by Breeth AI + Valkey</div>
            </div>
            {sessionId && (
              <div style={{ marginLeft: "auto", fontSize: 9, opacity: 0.7, textAlign: "right" }}>
                <div>Breeth Memory</div>
                <div style={{ color: "#68D391" }}>● Active</div>
              </div>
            )}
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: "14px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
            {messages.map((m, i) => (
              <div key={i}>
                <div style={{
                  display: "flex",
                  justifyContent: m.role === "user" ? "flex-end" : "flex-start",
                }}>
                  <div style={{
                    maxWidth: "80%",
                    background: m.role === "user" ? "linear-gradient(135deg, #667eea, #764ba2)" : "#F7FAFC",
                    color: m.role === "user" ? "#fff" : "#2D3748",
                    borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                    padding: "10px 14px",
                    fontSize: 13,
                    lineHeight: 1.5,
                  }}>
                    {m.content}
                  </div>
                </div>

                {/* Product cards */}
                {m.products && m.products.length > 0 && (
                  <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
                    {m.products.map((p) => (
                      <div key={p.productId} style={{
                        background: "#F7FAFC",
                        border: "1px solid #E2E8F0",
                        borderRadius: 10,
                        padding: "8px 12px",
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        fontSize: 12,
                      }}>
                        <div style={{ flexShrink: 0, width: 40, height: 40, background: "#EDF2F7", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <i className="ph ph-package" style={{ fontSize: 20, color: "#A0AEC0" }} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, color: "#2D3748", fontSize: 12 }}>{p.name}</div>
                          <div style={{ display: "flex", gap: 8, marginTop: 2, alignItems: "center" }}>
                            <span style={{ color: "#48BB78", fontWeight: 700 }}>₹{p.price?.toLocaleString("en-IN")}</span>
                            {p.rating > 0 && (
                              <span style={{ color: "#F6AD55", fontSize: 11 }}>★ {p.rating}</span>
                            )}
                            <span style={{
                              fontSize: 9,
                              padding: "1px 5px",
                              borderRadius: 4,
                              background: p.inStock ? "#C6F6D5" : "#FED7D7",
                              color: p.inStock ? "#276749" : "#9B2C2C",
                            }}>
                              {p.inStock ? "In Stock" : "Out of Stock"}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Follow-up question */}
                {m.followUp && (
                  <div style={{ marginTop: 6, fontSize: 11, color: "#718096", fontStyle: "italic", paddingLeft: 4 }}>
                    {m.followUp}
                  </div>
                )}

                {/* Valkey meta */}
                {m.meta && (
                  <div style={{ marginTop: 4, background: "#EBF8FF", borderRadius: 6, padding: "4px 8px", fontSize: 9, color: "#2C7A7B" }}>
                    <i className="ph ph-lightning" /> Valkey: <span style={{ fontFamily: "monospace" }}>{m.meta.valkeyOp?.split(" ")[0]}</span>
                    {m.meta.breethMemory === "personalized" && (
                      <span style={{ marginLeft: 6, color: "#6B46C1" }}>
                        <i className="ph ph-brain" /> Breeth: personalized
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div style={{ display: "flex", gap: 4, padding: "8px 14px" }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{
                    width: 8, height: 8, borderRadius: "50%", background: "#A0AEC0",
                    animation: `bounce 1.4s ${i * 0.2}s ease-in-out infinite`,
                  }} />
                ))}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick prompts */}
          <div style={{ padding: "6px 12px", borderTop: "1px solid #E2E8F0", display: "flex", gap: 6, overflowX: "auto" }}>
            {QUICK_PROMPTS.map(p => (
              <button key={p} onClick={() => send(p)} style={{
                background: "#EDF2F7",
                border: "none",
                borderRadius: 20,
                padding: "4px 10px",
                fontSize: 10,
                color: "#4A5568",
                cursor: "pointer",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}>
                {p}
              </button>
            ))}
          </div>

          {/* Input */}
          <div style={{ padding: "10px 14px", borderTop: "1px solid #E2E8F0", display: "flex", gap: 8 }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && send()}
              placeholder="Ask about products, deals, gifts…"
              style={{
                flex: 1,
                border: "1px solid #E2E8F0",
                borderRadius: 20,
                padding: "8px 14px",
                fontSize: 13,
                outline: "none",
              }}
            />
            <button
              onClick={() => send()}
              disabled={loading || !input.trim()}
              style={{
                background: "linear-gradient(135deg, #667eea, #764ba2)",
                color: "#fff",
                border: "none",
                borderRadius: "50%",
                width: 36,
                height: 36,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                opacity: loading || !input.trim() ? 0.5 : 1,
              }}
            >
              <i className="ph ph-paper-plane-tilt" style={{ fontSize: 16 }} />
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1); }
        }
      `}</style>
    </>
  );
}

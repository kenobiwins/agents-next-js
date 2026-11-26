"use client";

import { useEffect, useRef, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Cancel any in-flight request when the component unmounts.
  useEffect(() => () => abortRef.current?.abort(), []);

  // Streams a reply for `history` (which must end with a user message).
  async function run(history: Message[]) {
    setMessages([...history, { role: "assistant", content: "" }]);
    setError(null);
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) throw new Error((await res.text()) || "Request failed.");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          next[next.length - 1] = { ...last, content: last.content + chunk };
          return next;
        });
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setError((e as Error).message || "Something went wrong.");
      // Drop the unfinished assistant message so Retry starts clean.
      setMessages((prev) =>
        prev[prev.length - 1]?.role === "assistant" ? prev.slice(0, -1) : prev,
      );
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  }

  function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    run([...messages, { role: "user", content: text }]);
  }

  function retry() {
    if (!loading && messages.at(-1)?.role === "user") run(messages);
  }

  function clear() {
    abortRef.current?.abort();
    setMessages([]);
    setError(null);
    setLoading(false);
  }

  return (
    <div className="chat">
      <div className="messages">
        {messages.length === 0 && <p className="empty">Ask anything to get started.</p>}
        {messages.map((m, i) => (
          <div key={i} className={`message ${m.role}`}>
            {m.content || (loading && i === messages.length - 1 ? "…" : "")}
          </div>
        ))}
        {error && (
          <p className="error">
            {error}{" "}
            <button type="button" className="link" onClick={retry}>
              Retry
            </button>
          </p>
        )}
        <div ref={endRef} />
      </div>

      <div className="composer">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          placeholder="Write a message"
          rows={2}
          maxLength={4000}
          aria-label="Message"
        />
        {loading ? (
          <button type="button" onClick={() => abortRef.current?.abort()}>
            Stop
          </button>
        ) : (
          <button type="button" onClick={send} disabled={!input.trim()}>
            Send
          </button>
        )}
        {messages.length > 0 && !loading && (
          <button type="button" className="secondary" onClick={clear}>
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

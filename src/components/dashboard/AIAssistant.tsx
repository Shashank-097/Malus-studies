"use client";

import { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

/* ---------- Typing Dots ---------- */
function TypingDots() {
  return (
    <div className="flex gap-1 px-4 py-3 rounded-2xl bg-white shadow-sm w-fit">
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]" />
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
    </div>
  );
}

export default function AIAssistant() {
  const { user } = useAuth();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<
    { role: "user" | "assistant"; text: string }[]
  >([
    {
      role: "assistant",
      text: `Hi ${user?.name}, I’m your Smart Assistant 🍋. How can I help you today?`,
    },
  ]);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send() {
    if (!input.trim() || loading || !user) return;

    const question = input;
    setInput("");
    setLoading(true);

    setMessages((m) => [...m, { role: "user", text: question }]);

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: question,
          role: user.role,
          page: window.location.pathname,
        }),
      });

      const data = await res.json();

      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: data.text || "I couldn't find anything for that.",
        },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: "Something went wrong while checking your data.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-2">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
              m.role === "user"
                ? "ml-auto bg-yellow-400 text-white rounded-br-sm"
                : "bg-white text-gray-800 rounded-bl-sm"
            }`}
          >
            {m.text}
          </div>
        ))}

        {/* Assistant Thinking Dots */}
        {loading && (
          <div className="mt-2">
            <TypingDots />
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="mt-3 flex items-center gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask your assistant..."
          className="flex-1 px-4 py-3 rounded-full bg-white/70 border border-black/5 text-sm outline-none focus:ring-2 focus:ring-yellow-300"
        />

        <button
          onClick={send}
          disabled={!input || loading}
          className="w-11 h-11 flex items-center justify-center rounded-full bg-yellow-400 text-white hover:bg-yellow-500 disabled:opacity-40 transition"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}

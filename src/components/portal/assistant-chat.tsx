"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type ChatMessage = { role: "user" | "assistant"; text: string };

const suggestions = [
  "Should I use CNC machining or 3D printing for 20 prototype housings?",
  "Which aluminium alloy is best for an outdoor enclosure?",
  "What information do you need for an accurate quote?",
];

export function AssistantChat({ initialMessages }: { initialMessages: ChatMessage[] }) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setInput("");
    setBusy(true);
    setMessages((m) => [...m, { role: "user", text: message }, { role: "assistant", text: "" }]);

    const appendToReply = (chunk: string) =>
      setMessages((m) => {
        const next = [...m];
        const last = next[next.length - 1];
        next[next.length - 1] = { ...last, text: last.text + chunk };
        return next;
      });

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok || !res.body) {
        appendToReply(`[${(await res.text()) || "Something went wrong. Please try again."}]`);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        appendToReply(decoder.decode(value, { stream: true }));
      }
    } catch {
      appendToReply("[Connection problem. Please try again.]");
    } finally {
      setBusy(false);
    }
  }

  async function clear() {
    await fetch("/api/assistant", { method: "DELETE" });
    setMessages([]);
  }

  return (
    <div className="flex h-[70vh] max-w-3xl flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex-1 space-y-4 overflow-y-auto p-6">
        {messages.length === 0 && (
          <div className="space-y-2">
            <p className="text-sm text-slate-500">Try asking:</p>
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="block w-full rounded-xl border border-slate-200 px-4 py-3 text-left text-sm text-slate-700 hover:border-brand-500 hover:bg-brand-50"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap ${
                m.role === "user" ? "bg-brand-500 text-white" : "bg-slate-100 text-slate-800"
              }`}
            >
              {m.text || <span className="animate-pulse text-slate-400">Thinking…</span>}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-end gap-2 border-t border-slate-200 p-4"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          rows={1}
          placeholder="Ask a manufacturing question…"
          className="input flex-1 resize-none"
          maxLength={4000}
        />
        <button className="btn-primary" disabled={busy || !input.trim()}>
          Send
        </button>
        {messages.length > 0 && (
          <button type="button" onClick={clear} disabled={busy} className="btn-secondary">
            Clear
          </button>
        )}
      </form>
    </div>
  );
}

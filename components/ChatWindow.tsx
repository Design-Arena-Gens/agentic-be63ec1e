import { useState, FormEvent } from "react";
import { Message } from "@/lib/types";
import { MessageBubble } from "./MessageBubble";

interface ChatWindowProps {
  messages: Message[];
  onSend: (message: string) => Promise<void> | void;
  suggestions: string[];
  isPending: boolean;
  error?: string | null;
}

export function ChatWindow({
  messages,
  onSend,
  suggestions,
  isPending,
  error
}: ChatWindowProps) {
  const [draft, setDraft] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) return;
    const text = draft;
    setDraft("");
    await onSend(text.trim());
  };

  const handleSuggestion = async (suggestion: string) => {
    setDraft("");
    await onSend(suggestion);
  };

  return (
    <div className="flex h-full flex-col rounded-3xl border border-slate-200 bg-white shadow-lg">
      <header className="flex items-center gap-3 border-b border-slate-200 px-6 py-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-700 font-semibold">
          B
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Bright · AI Receptionist
          </h2>
          <p className="text-xs text-slate-500">
            Available now · Schedules appointments and answers general questions.
          </p>
        </div>
      </header>
      <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isPending={isPending && message.role === "assistant"}
          />
        ))}
        {isPending && (
          <div className="flex justify-start">
            <div className="rounded-2xl bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">
              Typing…
            </div>
          </div>
        )}
        {error && (
          <div className="flex justify-center">
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
              {error}
            </div>
          </div>
        )}
      </div>
      {!!suggestions.length && (
        <div className="flex flex-wrap gap-2 border-t border-slate-100 px-6 py-3">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => handleSuggestion(suggestion)}
              className="rounded-full border border-slate-200 px-4 py-1 text-xs font-medium text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-3 border-t border-slate-200 px-6 py-4"
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask Bright to schedule an appointment…"
          className="flex-1 rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 shadow-inner focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-200"
        />
        <button
          type="submit"
          className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-400"
          disabled={isPending}
        >
          Send
        </button>
      </form>
    </div>
  );
}

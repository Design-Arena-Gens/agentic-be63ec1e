import { useState, useEffect, useTransition } from "react";
import { AppointmentState, AssistantResponse, Message } from "@/lib/types";

export function useConversation() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [state, setState] = useState<AppointmentState | undefined>();
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!messages.length) {
      startTransition(() => {
        fetchAssistant([]);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchAssistant(
    updatedMessages: Message[],
    existingState?: AppointmentState
  ) {
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: updatedMessages,
          state: existingState ?? state
        })
      });

      if (!response.ok) {
        throw new Error("Assistant unavailable");
      }

      const data = (await response.json()) as AssistantResponse;
      setMessages((prev) => [...prev, data.message]);
      setState(data.state);
      setSuggestions(data.suggestions ?? []);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("We hit a snag — please try again.");
    }
  }

  async function send(content: string) {
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content,
      createdAt: new Date().toISOString()
    };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    startTransition(() => fetchAssistant(updatedMessages, state));
  }

  return {
    messages,
    state,
    suggestions,
    send,
    isPending,
    error
  };
}

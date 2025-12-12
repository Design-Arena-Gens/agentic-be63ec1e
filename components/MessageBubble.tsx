import clsx from "clsx";
import { Message } from "@/lib/types";

interface MessageBubbleProps {
  message: Message;
  isPending?: boolean;
}

export function MessageBubble({ message, isPending }: MessageBubbleProps) {
  const isAssistant = message.role === "assistant";

  return (
    <div
      className={clsx(
        "flex gap-2",
        isAssistant ? "justify-start" : "justify-end"
      )}
    >
      <div
        className={clsx(
          "max-w-[75%] rounded-2xl px-4 py-3 text-sm shadow-sm",
          isAssistant
            ? "bg-white text-slate-800 border border-slate-200"
            : "bg-brand-600 text-white"
        )}
      >
        <p>{message.content}</p>
        {isAssistant && isPending && (
          <span className="mt-2 inline-block text-xs text-slate-500">
            Typing…
          </span>
        )}
      </div>
    </div>
  );
}

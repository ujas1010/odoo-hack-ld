import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Sparkles, X, Send, Compass } from "lucide-react";
import type { AssistantMessage } from "@template/shared";
import { cn } from "@/lib/cn";
import { sendAssistantMessage } from "../api/assistant-api";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const WELCOME: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "Hi! I'm your Trip Copilot 🧭 Ask me anything about planning your trips, adding cities & activities, budgets, or sharing itineraries.",
};

const STARTER_QUESTIONS = [
  "What's my next trip?",
  "How do I add cities to a trip?",
  "How does the budget work?",
  "Suggest a destination for me",
];

let idSeq = 0;
const nextId = () => `msg-${++idSeq}`;

export function AssistantWidget() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const chatMutation = useMutation({
    mutationFn: sendAssistantMessage,
  });

  useEffect(() => {
    if (isOpen) {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, isOpen, chatMutation.isPending]);

  const respond = async (query: string) => {
    const trimmed = query.trim();
    if (!trimmed || chatMutation.isPending) return;

    const history: AssistantMessage[] = messages
      .filter((m) => m.id !== "welcome")
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.text }));

    setMessages((prev) => [
      ...prev,
      { id: nextId(), role: "user", text: trimmed },
    ]);
    setInput("");

    try {
      const res = await chatMutation.mutateAsync({
        message: trimmed,
        history,
        context: { route: location.pathname },
      });
      setMessages((prev) => [
        ...prev,
        { id: nextId(), role: "assistant", text: res.reply },
      ]);
    } catch (error) {
      const message =
        (error as { message?: string })?.message ??
        "Sorry, I couldn't reach the assistant. Please try again.";
      setMessages((prev) => [
        ...prev,
        { id: nextId(), role: "assistant", text: message },
      ]);
    }
  };

  return (
    <>
      {/* Floating launcher */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? "Close Trip Copilot" : "Open Trip Copilot"}
        className={cn(
          "fixed bottom-6 right-6 z-50 flex size-13 items-center justify-center rounded-full shadow-xl transition-all duration-200 cursor-pointer",
          "bg-gradient-to-r from-[#FF6B3D] via-[#FF6B38] to-[#FFC87A] text-white shadow-[#FF6B3D]/30",
          "hover:scale-105 active:scale-95 focus:outline-none focus:ring-4 focus:ring-[#FF6B3D]/30",
        )}
      >
        {isOpen ? (
          <X className="size-6 text-[#0B0D10]" />
        ) : (
          <Sparkles className="size-6 text-[#0B0D10]" />
        )}
      </button>

      {/* Panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Trip Copilot assistant"
          className={cn(
            "fixed bottom-22 right-6 z-50 flex w-[calc(100vw-3rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#1D2129] shadow-2xl",
            "h-[32rem] max-h-[calc(100vh-8rem)] animate-slide-up",
          )}
        >
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-white/5 bg-[#13181F] px-4.5 py-3.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-[#FF6B3D]/15 text-[#FF6B3D]">
              <Compass className="size-4.5" />
            </div>
            <div className="min-w-0">
              <p className="font-heading text-sm font-bold text-[#F7F8FA]">
                Trip Copilot
              </p>
              <p className="text-[11px] text-[#A1A7B3]">
                AI travel planning assistant
              </p>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex",
                  msg.role === "user" ? "justify-end" : "justify-start",
                )}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line",
                    msg.role === "user"
                      ? "bg-gradient-to-r from-[#FF6B3D] to-[#FF6B38] text-white rounded-br-xs shadow-xs"
                      : "bg-[#13181F] text-[#F7F8FA] border border-white/5 rounded-bl-xs",
                  )}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {chatMutation.isPending && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-xs bg-[#13181F] border border-white/5 px-3.5 py-2.5">
                  <span className="size-2 animate-bounce rounded-full bg-[#FF6B3D] [animation-delay:-0.3s]" />
                  <span className="size-2 animate-bounce rounded-full bg-[#FF6B3D] [animation-delay:-0.15s]" />
                  <span className="size-2 animate-bounce rounded-full bg-[#FF6B3D]" />
                </div>
              </div>
            )}
          </div>

          {/* Suggestions */}
          {messages.length <= 1 && !chatMutation.isPending && (
            <div className="flex flex-wrap gap-1.5 px-4 pb-3">
              {STARTER_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => respond(q)}
                  className="rounded-full border border-white/10 bg-[#13181F] px-2.5 py-1 text-[11px] font-medium text-[#A1A7B3] transition-colors hover:border-[#FF6B3D]/50 hover:text-[#F7F8FA] cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              respond(input);
            }}
            className="flex items-center gap-2 border-t border-white/5 p-3 bg-[#13181F]"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about planning, budgets, your trips…"
              className="h-10 flex-1 rounded-xl border border-white/10 bg-[#1D2129] px-3 text-xs text-[#F7F8FA] placeholder:text-[#6E7480] focus:border-[#FF6B3D] focus:outline-none focus:ring-2 focus:ring-[#FF6B3D]/20"
            />
            <button
              type="submit"
              disabled={!input.trim() || chatMutation.isPending}
              aria-label="Send message"
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FF6B3D] text-white transition-opacity hover:opacity-90 disabled:opacity-40 cursor-pointer"
            >
              <Send className="size-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

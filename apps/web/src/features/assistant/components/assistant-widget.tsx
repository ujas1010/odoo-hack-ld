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
  text: "Hi! I'm your Trip Copilot 🧭 Ask me anything about planning your trips, destination costs, adding cities & activities, budgets, or sharing itineraries.",
};

const STARTER_QUESTIONS = [
  "What's the total cost to visit Tokyo?",
  "What are my upcoming trips?",
  "How does the budget work?",
  "Suggest top destinations for me",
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
      {/* Floating launcher with larger size and glowing aura */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3">
        {!isOpen && (
          <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-[#1D2129] border border-white/10 px-3 py-1.5 text-xs font-bold text-[#F7F8FA] shadow-xl backdrop-blur-md animate-fade-in">
            <span className="size-2 rounded-full bg-[#FF6B3D] animate-ping" />
            Trip Copilot
          </span>
        )}

        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          aria-label={isOpen ? "Close Trip Copilot" : "Open Trip Copilot"}
          className={cn(
            "flex size-16 items-center justify-center rounded-full shadow-2xl transition-all duration-300 cursor-pointer",
            "bg-gradient-to-tr from-[#FF6B3D] via-[#FF6B38] to-[#FFC87A] text-[#0B0D10] shadow-[#FF6B3D]/40 ring-4 ring-[#FF6B3D]/30",
            "hover:scale-110 active:scale-95 focus:outline-none focus:ring-8 focus:ring-[#FF6B3D]/30",
          )}
        >
          {isOpen ? (
            <X className="size-7.5 text-[#0B0D10]" />
          ) : (
            <Sparkles className="size-7.5 text-[#0B0D10] animate-pulse" />
          )}
        </button>
      </div>

      {/* Panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Trip Copilot assistant"
          className={cn(
            "fixed bottom-26 right-6 z-50 flex w-[calc(100vw-3rem)] sm:w-[480px] max-w-lg flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#1D2129] shadow-2xl backdrop-blur-xl",
            "h-[38rem] max-h-[calc(100vh-9rem)] animate-slide-up",
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/5 bg-[#13181F] px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-[#FF6B3D]/15 text-[#FF6B3D]">
                <Compass className="size-5" />
              </div>
              <div className="min-w-0">
                <p className="font-heading text-base font-bold text-[#F7F8FA]">
                  Trip Copilot
                </p>
                <p className="text-xs text-[#A1A7B3]">
                  AI travel planning assistant
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 text-[#A1A7B3] hover:text-[#F7F8FA] cursor-pointer"
            >
              <X className="size-5" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-4 overflow-y-auto px-5 py-4"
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
                    "max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line",
                    msg.role === "user"
                      ? "bg-gradient-to-r from-[#FF6B3D] to-[#FF6B38] text-white rounded-br-xs shadow-sm font-medium"
                      : "bg-[#13181F] text-[#F7F8FA] border border-white/5 rounded-bl-xs shadow-xs",
                  )}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {chatMutation.isPending && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl bg-[#13181F] px-4 py-3 text-sm text-[#A1A7B3] border border-white/5">
                  <span className="size-2 animate-bounce rounded-full bg-[#FF6B3D] [animation-delay:-0.3s]" />
                  <span className="size-2 animate-bounce rounded-full bg-[#FF6B38] [animation-delay:-0.15s]" />
                  <span className="size-2 animate-bounce rounded-full bg-[#FFC87A]" />
                  <span className="ml-1 text-xs">Analyzing destination...</span>
                </div>
              </div>
            )}
          </div>

          {/* Suggested starters */}
          {messages.length <= 1 && (
            <div className="space-y-1.5 border-t border-white/5 bg-[#13181F]/70 px-4 py-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3]">
                Popular Inquiries
              </p>
              <div className="flex flex-wrap gap-1.5">
                {STARTER_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => respond(q)}
                    className="rounded-lg border border-white/5 bg-[#13181F] px-2.5 py-1 text-xs text-[#F7F8FA] hover:border-[#FF6B3D]/40 hover:text-[#FF6B3D] transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              respond(input);
            }}
            className="flex items-center gap-2 border-t border-white/5 bg-[#13181F] p-3.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about planning, budgets, your trips..."
              disabled={chatMutation.isPending}
              className="flex-1 rounded-xl border border-white/10 bg-[#1D2129] px-4 py-2.5 text-sm text-[#F7F8FA] placeholder:text-[#6E7480] focus:border-[#FF6B3D] focus:outline-none focus:ring-1 focus:ring-[#FF6B3D]/30"
            />
            <button
              type="submit"
              disabled={!input.trim() || chatMutation.isPending}
              aria-label="Send message"
              className={cn(
                "flex size-10.5 items-center justify-center rounded-xl bg-gradient-to-r from-[#FF6B3D] to-[#FF6B38] text-white transition-all cursor-pointer",
                "disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-95 shadow-md shadow-[#FF6B3D]/25",
              )}
            >
              <Send className="size-4.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

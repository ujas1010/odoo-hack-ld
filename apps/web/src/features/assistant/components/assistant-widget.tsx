import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, X, Send, Compass, ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { matchGuide, starterQuestions, type GuideEntry } from "../data/guide";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  route?: string;
  routeLabel?: string;
}

const WELCOME: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "Hi! I'm your Trip Copilot 🧭 I can guide you through planning trips, adding cities & activities, budgeting in ₹, and sharing. What would you like to do?",
};

let idSeq = 0;
const nextId = () => `msg-${++idSeq}`;

export function AssistantWidget() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, isOpen]);

  const respond = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: nextId(),
      role: "user",
      text: trimmed,
    };
    const match: GuideEntry = matchGuide(trimmed);
    const botMsg: ChatMessage = {
      id: nextId(),
      role: "assistant",
      text: match.answer,
      route: match.route,
      routeLabel: match.routeLabel,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  };

  const handleJump = (route: string) => {
    navigate(route);
    setIsOpen(false);
  };

  return (
    <>
      {/* Floating launcher */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? "Close Trip Copilot" : "Open Trip Copilot"}
        className={cn(
          "fixed bottom-6 right-6 z-50 flex size-14 items-center justify-center rounded-full shadow-xl transition-all duration-300",
          "bg-gradient-to-br from-primary to-secondary text-white",
          "hover:scale-105 active:scale-95 focus:outline-none focus:ring-4 focus:ring-primary/30",
        )}
      >
        {isOpen ? (
          <X className="size-6" />
        ) : (
          <Sparkles className="size-6 animate-pulse" />
        )}
      </button>

      {/* Panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Trip Copilot assistant"
          className={cn(
            "fixed bottom-24 right-6 z-50 flex w-[calc(100vw-3rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-2xl",
            "h-[32rem] max-h-[calc(100vh-8rem)] animate-slide-up",
          )}
        >
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-border bg-gradient-to-r from-primary/15 to-secondary/15 px-5 py-4">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/20 text-primary">
              <Compass className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-foreground">Trip Copilot</p>
              <p className="text-xs text-muted-foreground">
                Your travel planning guide
              </p>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-4 overflow-y-auto px-4 py-4"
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
                    "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line",
                    msg.role === "user"
                      ? "bg-primary text-white rounded-br-sm"
                      : "bg-surface-muted text-foreground rounded-bl-sm",
                  )}
                >
                  {msg.text}
                  {msg.route && msg.routeLabel && (
                    <button
                      type="button"
                      onClick={() => handleJump(msg.route!)}
                      className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-primary/15 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/25"
                    >
                      {msg.routeLabel}
                      <ArrowRight className="size-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Suggestions (only before the user has asked anything) */}
          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-2 px-4 pb-3">
              {starterQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => respond(q)}
                  className="rounded-full border border-border bg-surface-muted/60 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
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
            className="flex items-center gap-2 border-t border-border p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about planning, budgets, sharing…"
              className="h-10 flex-1 rounded-xl border border-border bg-surface-muted/50 px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message"
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              <Send className="size-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

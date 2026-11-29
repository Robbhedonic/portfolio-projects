import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Bot, Send, Sparkles, X } from "lucide-react";
import { askAssistant } from "@/lib/assistant.functions";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; content: string };

export function Assistant() {
  const { t, locale } = useI18n();
  const ask = useServerFn(askAssistant);
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sessionStorage.getItem("assistant-teaser")) return;
    const id = setTimeout(() => setTeaser(true), 2500);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [msgs, busy]);

  async function send(history: Msg[]) {
    setBusy(true);
    const res = await ask({ data: { locale, messages: history } }).catch(() => ({
      reply: null,
      error: "unavailable",
    }));
    setMsgs([
      ...history,
      {
        role: "assistant",
        content: res.reply ?? (history.length ? t("assistant.error") : t("assistant.greeting")),
      },
    ]);
    setBusy(false);
  }

  function openChat() {
    setOpen(true);
    setTeaser(false);
    sessionStorage.setItem("assistant-teaser", "1");
    if (msgs.length === 0 && !busy) void send([]);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = text.trim();
    if (!q || busy) return;
    setText("");
    const history: Msg[] = [...msgs, { role: "user", content: q.slice(0, 2000) }];
    setMsgs(history);
    void send(history.slice(-20));
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3">
      {open && (
        <div
          role="dialog"
          aria-label={t("assistant.title")}
          className="flex h-[min(520px,75vh)] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border bg-card/95 shadow-glow backdrop-blur-xl"
        >
          <div className="flex items-center gap-3 bg-brand px-4 py-3 text-primary-foreground">
            <span className="flex size-9 items-center justify-center rounded-full bg-background/20">
              <Sparkles className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="font-semibold">{t("assistant.title")}</div>
              <div className="text-xs opacity-80">{t("assistant.subtitle")}</div>
            </div>
            <button
              type="button"
              aria-label={t("assistant.close")}
              onClick={() => setOpen(false)}
              className="rounded-full p-1.5 hover:bg-background/20"
            >
              <X className="size-5" />
            </button>
          </div>
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {msgs.map((m, i) => (
              <div
                key={i}
                className={cn(
                  "max-w-[85%] rounded-2xl px-3.5 py-2 text-sm whitespace-pre-wrap",
                  m.role === "user" ? "ml-auto bg-primary text-primary-foreground" : "bg-muted",
                )}
              >
                {m.content}
              </div>
            ))}
            {busy && (
              <div className="flex w-16 gap-1 rounded-2xl bg-muted px-3.5 py-3">
                {[0, 1, 2].map((d) => (
                  <span
                    key={d}
                    className="size-2 animate-bounce rounded-full bg-muted-foreground"
                    style={{ animationDelay: `${d * 150}ms` }}
                  />
                ))}
              </div>
            )}
          </div>
          <form onSubmit={submit} className="flex gap-2 border-t p-3">
            <label htmlFor="assistant-input" className="sr-only">
              {t("assistant.placeholder")}
            </label>
            <input
              id="assistant-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={2000}
              placeholder={t("assistant.placeholder")}
              className="min-w-0 flex-1 rounded-full border bg-background px-4 py-2 text-sm outline-hidden focus:ring-2 focus:ring-ring"
            />
            <button
              type="submit"
              disabled={busy || !text.trim()}
              aria-label={t("assistant.send")}
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-50"
            >
              <Send className="size-4" />
            </button>
          </form>
        </div>
      )}
      {teaser && !open && (
        <button
          type="button"
          onClick={openChat}
          className="max-w-[260px] animate-in fade-in slide-in-from-bottom-2 rounded-2xl rounded-br-sm border bg-card px-4 py-3 text-left text-sm shadow-lg"
        >
          {t("assistant.teaser")}
        </button>
      )}
      <button
        type="button"
        onClick={() => (open ? setOpen(false) : openChat())}
        aria-label={t("assistant.open")}
        className="flex size-14 items-center justify-center rounded-full bg-brand text-primary-foreground shadow-glow transition hover:scale-105"
      >
        {open ? <X className="size-6" /> : <Bot className="size-6" />}
      </button>
    </div>
  );
}

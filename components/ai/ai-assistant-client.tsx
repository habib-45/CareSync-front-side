"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bot,
  BadgeCheck,
  Clock,
  FileHeart,
  HeartPulse,
  Info,
  MapPin,
  MessageSquareHeart,
  PhoneCall,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  UserRound,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { api, errorMessage, mediaUrl } from "@/lib/api";
import { departmentName, HOSPITAL, URGENCY_STYLES } from "@/lib/constants";
import { formatMoney, initials } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { AiReply, Doctor } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  reply?: AiReply;
}

const SUGGESTIONS = [
  {
    icon: HeartPulse,
    label: "Throbbing headache + light sensitivity",
    text: "I've had a throbbing headache on one side with light sensitivity for 3 days. Which specialist should I see?",
  },
  {
    icon: UserRound,
    label: "Child fever & cough",
    text: "My 4-year-old has had a fever of 101°F and a wet cough for 2 days. Should I see a pediatrician?",
  },
  {
    icon: Stethoscope,
    label: "Chest tightness on exertion",
    text: "I feel tightness in my chest when I climb stairs and sometimes my heart races. What should I do?",
  },
  {
    icon: Sparkles,
    label: "Itchy skin rash",
    text: "There's an itchy red rash on my forearm that keeps spreading for a week. Which doctor treats skin allergies?",
  },
  {
    icon: MapPin,
    label: "Knee pain after football",
    text: "My right knee hurts and swells after playing football last weekend. Which department should I visit?",
  },
];

const EMERGENCY_PATTERNS = /(chest pain|heart attack|can'?t breathe|difficulty breathing|shortness of breath|unconscious|fainted|severe bleeding|suicid|stroke|slurred speech|face droop|seizure|poison|overdose)/i;

function renderInline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) {
      return (
        <strong key={i} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function RichText({ text }: { text: string }) {
  const lines = text.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let bullets: string[] = [];

  const flushBullets = (key: string) => {
    if (bullets.length === 0) return;
    blocks.push(
      <ul key={key} className="my-1.5 space-y-1.5 pl-1">
        {bullets.map((item, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-current opacity-60" />
            <span>{renderInline(item)}</span>
          </li>
        ))}
      </ul>
    );
    bullets = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushBullets(`b-${index}`);
      return;
    }
    const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
    if (bulletMatch) {
      bullets.push(bulletMatch[1]);
      return;
    }
    flushBullets(`b-${index}`);
    const headingMatch = line.match(/^#{1,4}\s+(.*)$/);
    const cleaned = headingMatch ? headingMatch[1] : line;
    blocks.push(
      <p key={`p-${index}`} className={headingMatch ? "mt-2 font-bold" : undefined}>
        {renderInline(cleaned)}
      </p>
    );
  });
  flushBullets("b-final");

  return <div className="space-y-1.5">{blocks}</div>;
}

function MiniDoctor({ doctor }: { doctor: Doctor }) {
  const id = doctor.id || doctor._id;
  const avatar = mediaUrl(doctor.avatar);
  return (
    <Link
      href={`/doctors/${id}`}
      className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-3 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[var(--shadow-card)]"
    >
      {avatar ? (
        <img src={avatar} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
      ) : (
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-[13px] font-bold text-primary">
          {initials(doctor.name)}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1 truncate text-[13px] font-bold">
          Dr. {doctor.name}
          {doctor.verificationBadge && <BadgeCheck className="size-3.5 shrink-0 text-sky-600 dark:text-sky-400" />}
        </p>
        <p className="truncate text-[11.5px] font-semibold text-muted-foreground">
          {departmentName(doctor.department)} · {doctor.designation}
        </p>
        <p className="mt-0.5 flex items-center gap-2 text-[11px] font-semibold text-muted-foreground">
          <span className="text-primary">{formatMoney(doctor.consultationFee)}</span>
          {doctor.ratingAvg > 0 && (
            <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400">
              ★ {Number(doctor.ratingAvg).toFixed(1)}
            </span>
          )}
          <span>
            · {[doctor.inPersonAvailable !== false ? "In-Person" : null, doctor.onlineAvailable ? "Online" : null].filter(Boolean).join(" / ")}
          </span>
        </p>
      </div>
      <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition group-hover:text-primary" />
    </Link>
  );
}

export function AiAssistantClient() {
  const [messages, setMessages] = React.useState<ChatTurn[]>([]);
  const [input, setInput] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [engine, setEngine] = React.useState<AiReply["engine"] | null>(null);
  const [inputError, setInputError] = React.useState("");
  const scrollAnchorRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLTextAreaElement | null>(null);

  const greeting: ChatTurn = React.useMemo(
    () => ({
      id: "greeting",
      role: "assistant",
      content:
        "Hello — I'm the **CareSync Health Assistant**. Tell me what you're feeling (how long it's been going on, and anything that makes it better or worse) and I'll suggest the right department at Fouad Al-Khateeb Hospital, flag warning signs, and show verified specialists you can book.\n\nI can't diagnose illness or prescribe medicine, and for emergencies you should call the hospital immediately.",
    }),
    []
  );

  const allMessages = React.useMemo(() => [greeting, ...messages], [greeting, messages]);

  React.useEffect(() => {
    scrollAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  const lastReply = React.useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === "assistant" && messages[i].reply) return messages[i].reply!;
    }
    return null;
  }, [messages]);

  const send = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (sending) return;
    if (text.length < 2) {
      setInputError("Please describe your symptoms in a little more detail (at least 2 characters).");
      return;
    }
    if (text.length > 1200) {
      setInputError("Please keep each message under 1200 characters.");
      return;
    }
    setInputError("");

    const userTurn: ChatTurn = { id: `u-${Date.now()}`, role: "user", content: text };
    const history = messages
      .filter((m) => m.role === "assistant" || m.role === "user")
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userTurn]);
    setInput("");
    setSending(true);

    if (EMERGENCY_PATTERNS.test(text)) {
      toast.warning("Warning signs detected — if this is an emergency, call " + HOSPITAL.emergency + " now.", {
        duration: 7000,
      });
    }

    try {
      const res = await api<AiReply & { success: boolean }>("/api/ai/chat", {
        method: "POST",
        body: { message: text, history },
        token: null,
        timeoutMs: 45000,
      });
      const reply: AiReply = {
        message: res.message,
        recommendedDepartment: res.recommendedDepartment,
        urgency: res.urgency,
        redFlags: res.redFlags || [],
        suggestedDoctors: res.suggestedDoctors || [],
        disclaimers: res.disclaimers || [],
        source: res.source,
        engine: res.engine,
      };
      setEngine(reply.engine);
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "assistant", content: reply.message, reply },
      ]);
    } catch (err) {
      const msg = errorMessage(err);
      toast.error(msg);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-err-${Date.now()}`,
          role: "assistant",
          content: `I couldn't complete that request right now. ${msg}\n\nYou can try again, or browse specialists directly and call the hospital hotline if you need urgent help.`,
        },
      ]);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const resetChat = () => {
    if (sending) return;
    setMessages([]);
    setInput("");
    setInputError("");
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void send();
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="eyebrow">CareSync AI Health Assistant</p>
          <h1 className="mt-3 font-display text-[2.3rem] font-semibold leading-[1.06] tracking-[-0.035em] text-balance sm:text-[2.9rem]">
            Tell us what&apos;s wrong — we&apos;ll point you to the right specialist.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
            Describe your symptoms in plain language. The assistant checks for red flags, recommends a department at
            Fouad Al-Khateeb Hospital and matches verified specialists you can book right away.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/[0.06] px-3.5 py-1.5 text-[11.5px] font-bold text-primary">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            {engine
              ? `${engine.provider}${engine.geminiConfigured ? "" : " · smart triage"}`
              : "No account needed · Private by design"}
          </span>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Chat panel */}
        <section className="surface-card flex min-h-[560px] flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-border bg-secondary/35 px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-2xl bg-primary text-primary-foreground">
                <Bot className="size-5" />
              </span>
              <div>
                <p className="text-[13.5px] font-bold leading-tight">CareSync Health Assistant</p>
                <p className="text-[11px] font-semibold text-muted-foreground">
                  {sending ? "Thinking about your symptoms…" : "Online · Triage, not diagnosis"}
                </p>
              </div>
            </div>
            <Button variant="ghost" size="xs" className="rounded-lg" onClick={resetChat} disabled={sending || messages.length === 0}>
              <RotateCcw className="size-3.5" /> New chat
            </Button>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6" aria-live="polite">
            {allMessages.map((turn) => {
              if (turn.role === "user") {
                return (
                  <div key={turn.id} className="flex justify-end">
                    <div className="max-w-[88%] rounded-2xl rounded-br-md bg-primary px-4 py-3 text-[13.5px] leading-relaxed text-primary-foreground shadow-[var(--shadow-soft)] sm:max-w-[75%]">
                      {turn.content}
                    </div>
                  </div>
                );
              }
              const reply = turn.reply;
              const urgency = reply ? URGENCY_STYLES[reply.urgency] || URGENCY_STYLES.routine : null;
              return (
                <div key={turn.id} className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-mint text-pine">
                    <Sparkles className="size-4" />
                  </span>
                  <div className="min-w-0 max-w-[92%] space-y-3 sm:max-w-[88%]">
                    <div className="rounded-2xl rounded-tl-md border border-border bg-card px-4 py-3.5 text-[13.5px] leading-relaxed text-foreground/90">
                      <RichText text={turn.content} />
                    </div>

                    {reply && (
                      <>
                        {/* Urgency + department */}
                        <div className="flex flex-wrap items-center gap-2">
                          {urgency && (
                            <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11.5px] font-bold", urgency.className)}>
                              <Clock className="size-3.5" /> {urgency.label}
                            </span>
                          )}
                          {reply.recommendedDepartment && (
                            <Link
                              href={`/doctors?department=${reply.recommendedDepartment.slug}`}
                              className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/[0.06] px-3 py-1 text-[11.5px] font-bold text-primary transition hover:bg-primary/10"
                            >
                              <Stethoscope className="size-3.5" /> {reply.recommendedDepartment.name} department
                              <ArrowRight className="size-3.5" />
                            </Link>
                          )}
                        </div>

                        {reply.redFlags.length > 0 && (
                          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-[12.5px] leading-relaxed text-rose-800 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-200">
                            <p className="flex items-center gap-1.5 font-bold">
                              <ShieldAlert className="size-4 shrink-0" /> Warning signs to watch for
                            </p>
                            <ul className="mt-1.5 list-inside list-disc space-y-1">
                              {reply.redFlags.map((flag) => (
                                <li key={flag}>{flag}</li>
                              ))}
                            </ul>
                            <p className="mt-2 text-[11.5px] font-semibold">
                              If any of these appear, call {HOSPITAL.emergency} or go to the nearest emergency department
                              immediately.
                            </p>
                          </div>
                        )}

                        {reply.suggestedDoctors.length > 0 && (
                          <div>
                            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                              <BadgeCheck className="size-3.5 text-primary" /> Verified specialists who can help
                            </p>
                            <div className="grid gap-2.5 sm:grid-cols-2">
                              {reply.suggestedDoctors.map((doctor) => (
                                <MiniDoctor key={doctor.id || doctor._id} doctor={doctor} />
                              ))}
                            </div>
                          </div>
                        )}

                        {reply.disclaimers.length > 0 && (
                          <div className="flex items-start gap-2 rounded-xl bg-secondary/50 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-muted-foreground">
                            <Info className="mt-0.5 size-3.5 shrink-0" />
                            <span>{reply.disclaimers.join(" ")}</span>
                          </div>
                        )}

                        <p className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground/80">
                          {reply.engine?.provider || "CareSync"} · {reply.engine?.model || "triage"} ·{" "}
                          {reply.source === "gemini" ? "AI-generated triage" : "rule-based triage"}
                        </p>
                      </>
                    )}
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-mint text-pine">
                  <Sparkles className="size-4" />
                </span>
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-md border border-border bg-card px-4 py-3 text-[13px] font-semibold text-muted-foreground">
                  <span className="flex gap-1">
                    <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.2s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.1s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-primary" />
                  </span>
                  Reviewing your symptoms…
                </div>
              </div>
            )}
            <div ref={scrollAnchorRef} />
          </div>

          {/* Quick suggestions */}
          {messages.length === 0 && (
            <div className="border-t border-border px-4 py-4 sm:px-6">
              <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                Try one of these
              </p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => void send(item.text)}
                    disabled={sending}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-[12px] font-bold text-foreground transition hover:border-primary/40 hover:bg-primary/[0.05] hover:text-primary disabled:opacity-60"
                  >
                    <item.icon className="size-3.5 text-coral" />
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void send();
            }}
            className="border-t border-border bg-secondary/25 px-4 py-4 sm:px-6"
          >
            {inputError && (
              <p role="alert" className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-destructive">
                <AlertTriangle className="size-3.5" /> {inputError}
              </p>
            )}
            <div className="flex items-end gap-2 rounded-2xl border border-border bg-card p-2 shadow-[var(--shadow-soft)] focus-within:border-primary/50">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  if (inputError) setInputError("");
                }}
                onKeyDown={onKeyDown}
                rows={2}
                maxLength={1200}
                placeholder="Describe your symptoms, how long they've lasted, and any medicines you're taking…"
                className="max-h-36 min-h-[44px] flex-1 resize-none border-0 bg-transparent px-2.5 py-2 text-[13.5px] leading-relaxed text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
                aria-label="Message the health assistant"
                disabled={sending}
              />
              <Button type="submit" size="icon" className="shrink-0 rounded-xl" disabled={sending || input.trim().length < 2} aria-label="Send message">
                {sending ? <Spinner /> : <Send className="size-4" />}
              </Button>
            </div>
            <p className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
              <span>Press Enter to send · Shift + Enter for a new line</span>
              <span>{input.length}/1200</span>
            </p>
          </form>
        </section>

        {/* Sidebar */}
        <aside className="space-y-5">
          <section className="rounded-3xl bg-pine p-5 text-white">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-mint">
              <PhoneCall className="size-3.5" /> Emergency? Don&apos;t wait.
            </p>
            <p className="mt-2.5 text-[13px] leading-relaxed text-white/75">
              This assistant is for general guidance only. For chest pain, breathing difficulty, stroke signs, severe
              bleeding or any life-threatening emergency, seek immediate care.
            </p>
            <div className="mt-4 space-y-2">
              <a href={`tel:${HOSPITAL.emergency.replace(/\s+/g, "")}`} className="flex items-center justify-between rounded-2xl bg-coral px-3.5 py-2.5 text-[13px] font-bold transition hover:brightness-105">
                <span>Emergency · 24/7</span>
                <span className="font-mono text-[12.5px]">{HOSPITAL.emergency}</span>
              </a>
              <a href={`tel:${HOSPITAL.hotline.replace(/\s+/g, "")}`} className="flex items-center justify-between rounded-2xl bg-white/10 px-3.5 py-2.5 text-[13px] font-bold transition hover:bg-white/15">
                <span>Hospital hotline</span>
                <span className="font-mono text-[12.5px]">{HOSPITAL.hotline}</span>
              </a>
            </div>
          </section>

          {lastReply?.recommendedDepartment ? (
            <section className="surface-card p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Latest recommendation</p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.02em]">
                {lastReply.recommendedDepartment.name}
              </h2>
              {lastReply.recommendedDepartment.tagline && (
                <p className="mt-0.5 text-[12.5px] font-semibold text-coral">{lastReply.recommendedDepartment.tagline}</p>
              )}
              <p className="mt-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
                Browse verified specialists in this department at Fouad Al-Khateeb Hospital, compare fees and book a live
                slot.
              </p>
              <Button
                render={<Link href={`/doctors?department=${lastReply.recommendedDepartment.slug}`} />}
                className="mt-4 w-full rounded-xl"
              >
                See {lastReply.recommendedDepartment.name} specialists <ArrowRight className="size-4" />
              </Button>
            </section>
          ) : (
            <section className="surface-card p-5">
              <p className="flex items-center gap-2 text-[12.5px] font-bold">
                <FileHeart className="size-4 text-primary" /> What you&apos;ll get
              </p>
              <ul className="mt-3 space-y-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
                {[
                  "A likely department for your symptoms, mapped to our six hospital specialties",
                  "Urgency guidance — emergency, urgent, routine or self-care",
                  "Red-flag symptoms that need immediate emergency care",
                  "Up to three verified specialists with fees, ratings and booking links",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-coral" />
                    {line}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="surface-card p-5 text-[12px] leading-relaxed text-muted-foreground">
            <p className="flex items-center gap-2 text-[12.5px] font-bold text-foreground">
              <ShieldAlert className="size-4 text-coral" /> Medical disclaimer
            </p>
            <p className="mt-2">
              CareSync&apos;s assistant provides general health information and navigation help only. It does not
              diagnose conditions, recommend prescription medicines or replace a qualified doctor. Always consult a
              licensed physician about your health, and never delay emergency care because of something you read here.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/doctors" className="inline-flex items-center gap-1 font-bold text-primary hover:underline">
                <Video className="size-3.5" /> Browse specialists
              </Link>
              <span className="text-muted-foreground/40">·</span>
              <Link href="/contact" className="inline-flex items-center gap-1 font-bold text-primary hover:underline">
                <MessageSquareHeart className="size-3.5" /> Contact the care desk
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

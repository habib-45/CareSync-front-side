"use client";

import * as React from "react";
import {
  AlertCircle,
  Clock,
  Mail,
  MessageSquareText,
  Phone,
  RefreshCw,
  Search,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { TICKET_STATUS_STYLES } from "@/lib/constants";
import { formatDateTime, initials, titleCase } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Skeleton, Spinner } from "@/components/ui/spinner";
import { FilterChip, PaginationBar, Pill } from "@/components/dashboard/admin/shared";
import type { ContactTicket, Pagination } from "@/lib/types";
import { cn } from "@/lib/utils";

interface TicketsResponse {
  success: boolean;
  tickets: ContactTicket[];
  pagination: Pagination;
}

const LIMIT = 10;
const STATUSES = ["open", "in-progress", "resolved"] as const;

export function TicketsTab() {
  const [status, setStatus] = React.useState("");
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [data, setData] = React.useState<TicketsResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [reloadKey, setReloadKey] = React.useState(0);
  const [active, setActive] = React.useState<ContactTicket | null>(null);
  const [reply, setReply] = React.useState("");
  const [nextStatus, setNextStatus] = React.useState<ContactTicket["status"]>("open");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  React.useEffect(() => {
    let activeReq = true;
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
    if (status) params.set("status", status);
    if (search) params.set("search", search);
    api<TicketsResponse>(`/api/contact?${params.toString()}`)
      .then((res) => {
        if (activeReq) setData(res);
      })
      .catch((err) => {
        if (activeReq) setError(errorMessage(err));
      })
      .finally(() => {
        if (activeReq) setLoading(false);
      });
    return () => {
      activeReq = false;
    };
  }, [status, search, page, reloadKey]);

  const reload = () => setReloadKey((k) => k + 1);

  const openTicket = (ticket: ContactTicket) => {
    setActive(ticket);
    setReply(ticket.adminReply || "");
    setNextStatus(ticket.status);
  };

  const saveTicket = async () => {
    if (!active) return;
    if (nextStatus === "resolved" && reply.trim().length === 0) {
      toast.error("Add a short reply before resolving the ticket.");
      return;
    }
    setSaving(true);
    try {
      const res = await api<{ message: string; ticket: ContactTicket }>(`/api/contact/${active.id || active._id}`, {
        method: "PATCH",
        body: { status: nextStatus, adminReply: reply.trim() },
      });
      toast.success(res.message || "Ticket updated.");
      setActive(res.ticket);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const quickUpdate = async (ticket: ContactTicket, next: ContactTicket["status"]) => {
    try {
      const res = await api<{ message: string; ticket: ContactTicket }>(`/api/contact/${ticket.id || ticket._id}`, {
        method: "PATCH",
        body: { status: next },
      });
      toast.success(res.message || "Ticket status updated.");
      if (active && (active.id || active._id) === (ticket.id || ticket._id)) {
        setActive(res.ticket);
        setNextStatus(res.ticket.status);
      }
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <FilterChip
            active={status === ""}
            onClick={() => {
              setStatus("");
              setPage(1);
            }}
          >
            All tickets
          </FilterChip>
          {STATUSES.map((s) => (
            <FilterChip
              key={s}
              active={status === s}
              onClick={() => {
                setStatus(s);
                setPage(1);
              }}
            >
              {TICKET_STATUS_STYLES[s].label}
            </FilterChip>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search ref, name, subject…"
              className="field-input h-10 w-full pl-9"
              aria-label="Search support tickets"
            />
          </div>
          <Button variant="outline" size="icon-sm" onClick={reload} disabled={loading} aria-label="Refresh tickets">
            <RefreshCw className={cn("size-4", loading && "animate-spin")} />
          </Button>
        </div>
      </div>

      {error && (
        <div className="mt-5 flex flex-col justify-between gap-3 rounded-2xl border border-destructive/25 bg-destructive/5 p-4 text-sm sm:flex-row sm:items-center">
          <p className="flex items-center gap-2 font-semibold text-destructive">
            <AlertCircle className="size-4" /> {error}
          </p>
          <Button variant="outline" size="sm" onClick={reload}>
            <RefreshCw className="size-3.5" /> Try again
          </Button>
        </div>
      )}

      <div className="mt-5">
        {loading && !data ? (
          <div className="surface-card space-y-3 p-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        ) : !data || data.tickets.length === 0 ? (
          <div className="surface-card flex flex-col items-center px-6 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
              <MessageSquareText className="size-6" />
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold">
              {status === "open" ? "Inbox zero — no open tickets" : "No support tickets here"}
            </h3>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Messages submitted through the public Contact page land here with a ticket reference.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {data.tickets.map((ticket) => {
              const style = TICKET_STATUS_STYLES[ticket.status] || TICKET_STATUS_STYLES.open;
              return (
                <article key={ticket.id || ticket._id} className="surface-card p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex min-w-0 items-start gap-3.5">
                      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-[13px] font-bold text-primary">
                        {initials(ticket.name)}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-[18px] font-semibold leading-tight tracking-[-0.02em]">
                            {ticket.subject}
                          </h3>
                          <Pill label={style.label} className={style.className} />
                          <span className="font-mono text-[11px] font-bold text-muted-foreground">{ticket.ticketRef}</span>
                        </div>
                        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-semibold text-muted-foreground">
                          <span>{ticket.name}</span>
                          <span className="inline-flex items-center gap-1">
                            <Mail className="size-3.5" /> {ticket.email}
                          </span>
                          {ticket.phone && (
                            <span className="inline-flex items-center gap-1">
                              <Phone className="size-3.5" /> {ticket.phone}
                            </span>
                          )}
                          <span className="rounded-full bg-secondary px-2 py-0.5 text-[10.5px] capitalize">
                            {titleCase(ticket.category)}
                          </span>
                        </p>
                        <p className="mt-2.5 line-clamp-2 whitespace-pre-line text-[13px] leading-relaxed text-foreground/80">
                          {ticket.message}
                        </p>
                        {ticket.adminReply && (
                          <p className="mt-2.5 line-clamp-2 rounded-xl border border-primary/15 bg-primary/[0.04] px-3.5 py-2 text-[12.5px] leading-relaxed">
                            <span className="font-bold text-primary">Care team reply: </span>
                            {ticket.adminReply}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-stretch gap-2 lg:items-end">
                      <p className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-muted-foreground">
                        <Clock className="size-3.5" /> {formatDateTime(ticket.createdAt)}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {ticket.status === "open" && (
                          <Button
                            size="xs"
                            variant="outline"
                            className="rounded-lg"
                            onClick={() => quickUpdate(ticket, "in-progress")}
                          >
                            Start handling
                          </Button>
                        )}
                        <Button size="xs" className="rounded-lg" onClick={() => openTicket(ticket)}>
                          <MessageSquareText className="size-3.5" />
                          {ticket.status === "resolved" ? "View thread" : "Reply"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <PaginationBar pagination={data?.pagination || null} onPage={setPage} busy={loading} />

      <Modal
        open={Boolean(active)}
        onClose={saving ? () => {} : () => setActive(null)}
        title={active ? `Ticket ${active.ticketRef}` : "Ticket"}
        description={active ? `${active.subject} · received ${formatDateTime(active.createdAt)}` : undefined}
        size="lg"
        footer={
          active ? (
            <>
              <Button variant="outline" onClick={() => setActive(null)} disabled={saving}>
                Close
              </Button>
              <Button onClick={saveTicket} disabled={saving}>
                {saving ? <Spinner /> : <Send className="size-4" />}
                {saving ? "Saving…" : "Save reply & status"}
              </Button>
            </>
          ) : null
        }
      >
        {active && (
          <div className="space-y-5">
            <div className="grid gap-3 rounded-2xl bg-secondary/45 p-4 text-[12.5px] sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">From</p>
                <p className="mt-0.5 font-bold">{active.name}</p>
                <p className="text-muted-foreground">{active.email}</p>
                {active.phone && <p className="text-muted-foreground">{active.phone}</p>}
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Category &amp; current state</p>
                <p className="mt-0.5 font-bold capitalize">{titleCase(active.category)}</p>
                <Pill
                  label={(TICKET_STATUS_STYLES[active.status] || TICKET_STATUS_STYLES.open).label}
                  className={cn("mt-1.5", (TICKET_STATUS_STYLES[active.status] || TICKET_STATUS_STYLES.open).className)}
                />
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Patient message</p>
              <p className="mt-2 whitespace-pre-line rounded-2xl border border-border bg-card px-4 py-3.5 text-[13.5px] leading-relaxed text-foreground/85">
                {active.message}
              </p>
            </div>

            <div>
              <label className="field-label" htmlFor="ticket-reply">
                Care team reply <span className="font-normal text-muted-foreground">(stored on the ticket)</span>
              </label>
              <textarea
                id="ticket-reply"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                rows={5}
                maxLength={2000}
                placeholder="Write a helpful, clear response for the patient…"
                className="field-textarea"
                disabled={saving}
              />
              <p className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>Replies are recorded against this ticket in MongoDB for audit.</span>
                <span>{reply.length}/2000</span>
              </p>
            </div>

            <div>
              <p className="field-label">Update ticket status</p>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map((s) => {
                  const style = TICKET_STATUS_STYLES[s];
                  const selected = nextStatus === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setNextStatus(s)}
                      disabled={saving}
                      className={cn(
                        "rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition",
                        selected ? style.className : "border-border bg-card text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {style.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

"use client";

import * as React from "react";
import { NotebookPen, Save } from "lucide-react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { Appointment } from "@/lib/types";

export function NotesModal({
  appointment,
  onClose,
  onSaved,
}: {
  appointment: Appointment | null;
  onClose: () => void;
  onSaved: (updated: Appointment) => void;
}) {
  const [notes, setNotes] = React.useState("");
  const [attachmentName, setAttachmentName] = React.useState("");
  const [attachmentUrl, setAttachmentUrl] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [formError, setFormError] = React.useState("");
  const id = appointment?.id || appointment?._id || "";

  React.useEffect(() => {
    if (!appointment) return;
    setNotes(appointment.consultationNotes || "");
    setAttachmentName(appointment.notesAttachment?.name || "");
    setAttachmentUrl(appointment.notesAttachment?.url || "");
    setFormError("");
  }, [appointment]);

  if (!appointment) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError("");
    if (attachmentUrl.trim() && !/^https?:\/\//i.test(attachmentUrl.trim())) {
      setFormError("Attachment link must start with http:// or https://");
      return;
    }
    setBusy(true);
    try {
      const res = await api<{ message: string; appointment: Appointment }>(`/api/appointments/${id}/notes`, {
        method: "PUT",
        body: {
          consultationNotes: notes.trim(),
          notesAttachment: {
            name: attachmentName.trim(),
            url: attachmentUrl.trim(),
          },
        },
      });
      toast.success(res.message || "Consultation notes saved.");
      onSaved(res.appointment);
      onClose();
    } catch (err) {
      const message = errorMessage(err);
      setFormError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={Boolean(appointment)}
      onClose={busy ? () => {} : onClose}
      title="Consultation notes"
      description={`${appointment.patientName} · ${appointment.bookingRef} · ${appointment.date} at ${appointment.startTime}`}
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form="notes-form" disabled={busy}>
            {busy ? <Spinner /> : <Save className="size-4" />}
            {busy ? "Saving…" : "Save notes"}
          </Button>
        </>
      }
    >
      <form id="notes-form" onSubmit={submit} className="space-y-4" noValidate>
        {formError && (
          <div role="alert" className="rounded-xl border border-destructive/25 bg-destructive/8 px-3.5 py-2.5 text-[13px] font-semibold text-destructive">
            {formError}
          </div>
        )}

        <div>
          <label className="field-label flex items-center gap-1.5" htmlFor="notes-body">
            <NotebookPen className="size-4 text-primary" /> Clinical notes
          </label>
          <textarea
            id="notes-body"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={9}
            maxLength={6000}
            placeholder="History, examination findings, assessment, plan, counselling given…"
            className="field-textarea"
            disabled={busy}
          />
          <p className="mt-1 text-right text-[11px] text-muted-foreground">{notes.length}/6000</p>
        </div>

        <div className="rounded-2xl border border-border bg-secondary/35 p-3.5">
          <p className="text-[12.5px] font-bold">Attachment link <span className="font-normal text-muted-foreground">(optional)</span></p>
          <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">
            Link a lab report, scan or referral document. The patient can open this link from their consultation record.
          </p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            <div>
              <label className="field-label text-[11.5px]" htmlFor="notes-att-name">
                Document label
              </label>
              <input
                id="notes-att-name"
                value={attachmentName}
                onChange={(e) => setAttachmentName(e.target.value)}
                placeholder="e.g. ECG report"
                className="field-input h-10"
                disabled={busy}
              />
            </div>
            <div>
              <label className="field-label text-[11.5px]" htmlFor="notes-att-url">
                Document URL
              </label>
              <input
                id="notes-att-url"
                type="url"
                value={attachmentUrl}
                onChange={(e) => setAttachmentUrl(e.target.value)}
                placeholder="https://…"
                className="field-input h-10"
                disabled={busy}
              />
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}

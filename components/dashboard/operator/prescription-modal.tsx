"use client";

import * as React from "react";
import { FileHeart, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { Appointment, Medication } from "@/lib/types";

const EMPTY_MED: Medication = {
  name: "",
  dosage: "",
  frequency: "",
  duration: "",
  instructions: "",
};

function initialMeds(appointment: Appointment | null): Medication[] {
  const existing = appointment?.prescription?.medications;
  if (existing && existing.length > 0) {
    return existing.map((m) => ({
      name: m.name || "",
      dosage: m.dosage || "",
      frequency: m.frequency || "",
      duration: m.duration || "",
      instructions: m.instructions || "",
    }));
  }
  return [{ ...EMPTY_MED }];
}

export function PrescriptionModal({
  appointment,
  onClose,
  onSaved,
}: {
  appointment: Appointment | null;
  onClose: () => void;
  onSaved: (updated: Appointment) => void;
}) {
  const [diagnosis, setDiagnosis] = React.useState("");
  const [advice, setAdvice] = React.useState("");
  const [followUpDate, setFollowUpDate] = React.useState("");
  const [meds, setMeds] = React.useState<Medication[]>([{ ...EMPTY_MED }]);
  const [busy, setBusy] = React.useState(false);
  const [formError, setFormError] = React.useState("");
  const id = appointment?.id || appointment?._id || "";

  React.useEffect(() => {
    if (!appointment) return;
    setDiagnosis(appointment.prescription?.diagnosis || "");
    setAdvice(appointment.prescription?.advice || "");
    setFollowUpDate(appointment.prescription?.followUpDate || "");
    setMeds(initialMeds(appointment));
    setFormError("");
  }, [appointment]);

  if (!appointment) return null;

  const updateMed = (index: number, patch: Partial<Medication>) => {
    setMeds((prev) => prev.map((m, i) => (i === index ? { ...m, ...patch } : m)));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError("");
    if (diagnosis.trim().length < 2) {
      setFormError("Please enter a clinical diagnosis or impression.");
      return;
    }
    const cleanMeds = meds
      .filter((m) => m.name.trim())
      .map((m) => ({
        name: m.name.trim(),
        dosage: m.dosage.trim(),
        frequency: m.frequency.trim(),
        duration: m.duration.trim(),
        instructions: m.instructions.trim(),
      }));
    if (cleanMeds.length === 0) {
      setFormError("Add at least one medication with a name.");
      return;
    }
    setBusy(true);
    try {
      const res = await api<{ message: string; appointment: Appointment }>(`/api/appointments/${id}/prescription`, {
        method: "PUT",
        body: {
          diagnosis: diagnosis.trim(),
          medications: cleanMeds,
          advice: advice.trim(),
          followUpDate: followUpDate || "",
        },
      });
      toast.success(res.message || "Digital prescription issued to the patient.");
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
      title={appointment.prescription ? "Update digital prescription" : "Issue digital prescription"}
      description={`${appointment.patientName} · ${appointment.bookingRef} · ${appointment.date} at ${appointment.startTime}`}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form="prescription-form" disabled={busy}>
            {busy ? <Spinner /> : <FileHeart className="size-4" />}
            {busy ? "Issuing…" : appointment.prescription ? "Save changes" : "Issue prescription"}
          </Button>
        </>
      }
    >
      <form id="prescription-form" onSubmit={submit} className="space-y-5" noValidate>
        {formError && (
          <div role="alert" className="rounded-xl border border-destructive/25 bg-destructive/8 px-3.5 py-2.5 text-[13px] font-semibold text-destructive">
            {formError}
          </div>
        )}

        <div className="rounded-2xl bg-secondary/45 p-3.5 text-[12.5px] leading-relaxed">
          <p className="font-bold text-foreground">Presenting concern</p>
          <p className="mt-1 text-muted-foreground">{appointment.reason}</p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] font-semibold text-muted-foreground">
            <span>Patient: {appointment.patientName}</span>
            {appointment.patientAge !== undefined && appointment.patientAge !== null && (
              <span>Age: {appointment.patientAge}</span>
            )}
            {appointment.patientGender && <span className="capitalize">Gender: {appointment.patientGender}</span>}
            <span>Mode: {appointment.mode}</span>
          </div>
        </div>

        <div>
          <label className="field-label" htmlFor="rx-diagnosis">
            Diagnosis / clinical impression
          </label>
          <textarea
            id="rx-diagnosis"
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
            rows={2}
            maxLength={500}
            placeholder="e.g. Stage 1 hypertension with mild migraine episodes"
            className="field-textarea"
            required
            disabled={busy}
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[13px] font-semibold">Medications</p>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => setMeds((prev) => [...prev, { ...EMPTY_MED }])}
              disabled={busy || meds.length >= 15}
            >
              <Plus className="size-3.5" /> Add medication
            </Button>
          </div>
          <div className="space-y-3">
            {meds.map((med, index) => (
              <div key={index} className="rounded-2xl border border-border bg-card p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Medication {index + 1}
                  </p>
                  {meds.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setMeds((prev) => prev.filter((_, i) => i !== index))}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-bold text-destructive transition hover:bg-destructive/10"
                      disabled={busy}
                    >
                      <Trash2 className="size-3.5" /> Remove
                    </button>
                  )}
                </div>
                <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="field-label text-[11.5px]" htmlFor={`med-name-${index}`}>
                      Medicine name
                    </label>
                    <input
                      id={`med-name-${index}`}
                      value={med.name}
                      onChange={(e) => updateMed(index, { name: e.target.value })}
                      placeholder="e.g. Amlodipine 5 mg tablet"
                      className="field-input h-10"
                      disabled={busy}
                    />
                  </div>
                  <div>
                    <label className="field-label text-[11.5px]" htmlFor={`med-dosage-${index}`}>
                      Dosage
                    </label>
                    <input
                      id={`med-dosage-${index}`}
                      value={med.dosage}
                      onChange={(e) => updateMed(index, { dosage: e.target.value })}
                      placeholder="1 tablet"
                      className="field-input h-10"
                      disabled={busy}
                    />
                  </div>
                  <div>
                    <label className="field-label text-[11.5px]" htmlFor={`med-frequency-${index}`}>
                      Frequency
                    </label>
                    <input
                      id={`med-frequency-${index}`}
                      value={med.frequency}
                      onChange={(e) => updateMed(index, { frequency: e.target.value })}
                      placeholder="Once daily after breakfast"
                      className="field-input h-10"
                      disabled={busy}
                    />
                  </div>
                  <div>
                    <label className="field-label text-[11.5px]" htmlFor={`med-duration-${index}`}>
                      Duration
                    </label>
                    <input
                      id={`med-duration-${index}`}
                      value={med.duration}
                      onChange={(e) => updateMed(index, { duration: e.target.value })}
                      placeholder="30 days"
                      className="field-input h-10"
                      disabled={busy}
                    />
                  </div>
                  <div>
                    <label className="field-label text-[11.5px]" htmlFor={`med-instructions-${index}`}>
                      Instructions
                    </label>
                    <input
                      id={`med-instructions-${index}`}
                      value={med.instructions}
                      onChange={(e) => updateMed(index, { instructions: e.target.value })}
                      placeholder="e.g. Take with water, avoid grapefruit"
                      className="field-input h-10"
                      disabled={busy}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="rx-advice">
              Advice &amp; lifestyle guidance
            </label>
            <textarea
              id="rx-advice"
              value={advice}
              onChange={(e) => setAdvice(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="Diet, activity, warning signs to watch for…"
              className="field-textarea"
              disabled={busy}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="rx-followup">
              Follow-up date <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <input
              id="rx-followup"
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              className="field-input"
              disabled={busy}
            />
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
              The patient sees this prescription, its medicines and the follow-up date immediately in their dashboard.
            </p>
          </div>
        </div>
      </form>
    </Modal>
  );
}

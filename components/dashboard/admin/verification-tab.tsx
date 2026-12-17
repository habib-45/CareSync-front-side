"use client";

import * as React from "react";
import {
  AlertCircle,
  Award,
  BadgeCheck,
  Ban,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileBadge,
  Mail,
  Phone,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { api, errorMessage, mediaUrl } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { DEPARTMENTS, departmentName, VERIFICATION_STYLES } from "@/lib/constants";
import { formatDate, initials } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Modal } from "@/components/ui/modal";
import { Skeleton, Spinner } from "@/components/ui/spinner";
import { FilterChip, PaginationBar, Pill } from "@/components/dashboard/admin/shared";
import type { Doctor, Pagination, User } from "@/lib/types";
import { cn } from "@/lib/utils";

interface AdminDoctor extends Doctor {
  applicant?: User | null;
}

interface AdminDoctorsResponse {
  success: boolean;
  doctors: AdminDoctor[];
  counts: { all: number; pending: number; approved: number; rejected: number };
  pagination: Pagination;
}

type StatusFilter = "all" | "pending" | "approved" | "rejected";

const LIMIT = 9;

export function VerificationTab() {
  const { user: currentUser } = useAuth();
  const [status, setStatus] = React.useState<StatusFilter>("pending");
  const [department, setDepartment] = React.useState("");
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [data, setData] = React.useState<AdminDoctorsResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [reloadKey, setReloadKey] = React.useState(0);
  const [inspect, setInspect] = React.useState<AdminDoctor | null>(null);
  const [rejectTarget, setRejectTarget] = React.useState<AdminDoctor | null>(null);
  const [rejectReason, setRejectReason] = React.useState("");
  const [approveTarget, setApproveTarget] = React.useState<AdminDoctor | null>(null);
  const [approveBadge, setApproveBadge] = React.useState(true);
  const [suspendTarget, setSuspendTarget] = React.useState<AdminDoctor | null>(null);
  const [busyId, setBusyId] = React.useState("");
  const [dialogBusy, setDialogBusy] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ status, page: String(page), limit: String(LIMIT) });
    if (department) params.set("department", department);
    if (search) params.set("search", search);
    api<AdminDoctorsResponse>(`/api/admin/doctors?${params.toString()}`)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(errorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [status, department, search, page, reloadKey]);

  const reload = () => setReloadKey((k) => k + 1);

  const patchDoctor = async (
    doctor: AdminDoctor,
    path: "verify" | "badge" | "status",
    body: Record<string, unknown>,
    fallbackMessage: string
  ) => {
    const id = doctor.id || doctor._id;
    setBusyId(id);
    try {
      const res = await api<{ message: string }>(`/api/admin/doctors/${id}/${path}`, { method: "PATCH", body });
      toast.success(res.message || fallbackMessage);
      reload();
      return true;
    } catch (err) {
      toast.error(errorMessage(err));
      return false;
    } finally {
      setBusyId("");
    }
  };

  const confirmApprove = async () => {
    if (!approveTarget) return;
    setDialogBusy(true);
    const ok = await patchDoctor(
      approveTarget,
      "verify",
      { action: "approve", verificationBadge: approveBadge },
      "Specialist approved."
    );
    setDialogBusy(false);
    if (ok) setApproveTarget(null);
  };

  const confirmReject = async () => {
    if (!rejectTarget) return;
    if (rejectReason.trim().length < 4) {
      toast.error("Please provide a short rejection reason (at least 4 characters).");
      return;
    }
    setDialogBusy(true);
    const ok = await patchDoctor(
      rejectTarget,
      "verify",
      { action: "reject", reason: rejectReason.trim() },
      "Application rejected."
    );
    setDialogBusy(false);
    if (ok) {
      setRejectTarget(null);
      setRejectReason("");
    }
  };

  const confirmToggleActive = async () => {
    if (!suspendTarget) return;
    const nextActive = !suspendTarget.isActive;
    setDialogBusy(true);
    const ok = await patchDoctor(
      suspendTarget,
      "status",
      { isActive: nextActive },
      nextActive ? "Specialist reactivated." : "Specialist suspended."
    );
    setDialogBusy(false);
    if (ok) setSuspendTarget(null);
  };

  const counts = data?.counts || { all: 0, pending: 0, approved: 0, rejected: 0 };

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "pending", label: "Pending review" },
              { key: "approved", label: "Approved" },
              { key: "rejected", label: "Rejected" },
              { key: "all", label: "All profiles" },
            ] as { key: StatusFilter; label: string }[]
          ).map((opt) => (
            <FilterChip
              key={opt.key}
              active={status === opt.key}
              onClick={() => {
                setStatus(opt.key);
                setPage(1);
              }}
              count={counts[opt.key]}
            >
              {opt.label}
            </FilterChip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setPage(1);
            }}
            className="field-select h-10 w-auto min-w-[160px] text-[13px]"
            aria-label="Filter by department"
          >
            <option value="">All departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, reg. no…"
              className="field-input h-10 w-full pl-9 sm:w-60"
              aria-label="Search specialist applications"
            />
          </div>
          <Button variant="outline" size="icon-sm" onClick={reload} disabled={loading} aria-label="Refresh applications">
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

      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {loading && !data ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="surface-card p-5">
              <div className="flex items-center gap-3">
                <Skeleton className="size-14 rounded-2xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
              <Skeleton className="mt-4 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-5/6" />
              <Skeleton className="mt-5 h-9 w-full rounded-xl" />
            </div>
          ))
        ) : !data || data.doctors.length === 0 ? (
          <div className="surface-card col-span-full flex flex-col items-center px-6 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
              <ShieldCheck className="size-6" />
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold">
              {search ? "No applications match your search" : status === "pending" ? "Verification queue is clear" : "No specialist profiles here"}
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              {search
                ? "Try a different name, registration number or department."
                : status === "pending"
                  ? "All submitted specialist applications have been reviewed. New doctor registrations will appear here automatically."
                  : "Switch the filter above to see other specialist profiles."}
            </p>
          </div>
        ) : (
          data.doctors.map((doctor) => {
            const id = doctor.id || doctor._id;
            const applicant = doctor.applicant || (typeof doctor.user === "object" ? (doctor.user as unknown as User) : null);
            const statusStyle = VERIFICATION_STYLES[doctor.verificationStatus] || VERIFICATION_STYLES.pending;
            const isBusy = busyId === id;
            const isSelf = Boolean(
              currentUser && applicant && String(applicant.id || applicant._id) === String(currentUser.id || currentUser._id)
            );
            const avatar = mediaUrl(doctor.avatar || applicant?.avatar || "");
            return (
              <article key={id} className="surface-card flex flex-col p-5">
                <div className="flex items-start gap-3">
                  {avatar ? (
                    <img src={avatar} alt="" className="size-14 shrink-0 rounded-2xl object-cover" />
                  ) : (
                    <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary/10 font-display text-lg font-semibold text-primary">
                      {initials(doctor.name)}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="font-display text-[19px] font-semibold leading-tight tracking-[-0.02em]">
                        Dr. {doctor.name}
                      </h3>
                      {doctor.verificationBadge && doctor.verificationStatus === "approved" && (
                        <BadgeCheck className="size-4 shrink-0 text-sky-600 dark:text-sky-400" aria-label="Verification badge active" />
                      )}
                    </div>
                    <p className="mt-0.5 text-[12px] font-semibold text-muted-foreground">
                      {departmentName(doctor.department)} · {doctor.designation || "Specialist"}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <Pill label={statusStyle.label} className={statusStyle.className} />
                      {doctor.verificationStatus === "approved" && (
                        <Pill
                          label={doctor.isActive ? "Active" : "Suspended"}
                          className={
                            doctor.isActive
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300"
                              : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300"
                          }
                        />
                      )}
                    </div>
                  </div>
                </div>

                <dl className="mt-4 space-y-2 rounded-2xl bg-secondary/40 p-3.5 text-[12px]">
                  <div className="flex items-start justify-between gap-3">
                    <dt className="font-semibold text-muted-foreground">BMDC / registration</dt>
                    <dd className="text-right font-bold">
                      {doctor.registrationNumber || <span className="text-amber-700 dark:text-amber-300">Not submitted</span>}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="font-semibold text-muted-foreground">Experience &amp; fee</dt>
                    <dd className="text-right font-bold">
                      {doctor.experienceYears || 0} yrs · ৳{Number(doctor.consultationFee || 0).toLocaleString("en-BD")}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="font-semibold text-muted-foreground">Email</dt>
                    <dd className="flex min-w-0 items-center gap-1 truncate text-right font-semibold">
                      <Mail className="size-3 shrink-0 text-primary/70" />
                      <span className="truncate">{applicant?.email || doctor.email || "—"}</span>
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="font-semibold text-muted-foreground">Phone</dt>
                    <dd className="flex items-center gap-1 text-right font-semibold">
                      <Phone className="size-3 shrink-0 text-primary/70" />
                      {applicant?.phone || "—"}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="font-semibold text-muted-foreground">Applied</dt>
                    <dd className="text-right font-semibold">{formatDate(doctor.createdAt)}</dd>
                  </div>
                </dl>

                {doctor.verificationStatus === "rejected" && doctor.rejectionReason && (
                  <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] leading-relaxed text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300">
                    <span className="font-bold">Rejection note: </span>
                    {doctor.rejectionReason}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" className="rounded-xl" onClick={() => setInspect(doctor)}>
                    <Eye className="size-4" /> Inspect credentials
                  </Button>
                  {doctor.registrationNumber && (
                    <a
                      href={mediaUrl(doctor.licenseDocument) || "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-[12.5px] font-bold text-primary transition hover:border-primary/35 hover:bg-primary/5"
                    >
                      <FileBadge className="size-4" /> Licence document
                      <ExternalLink className="size-3" />
                    </a>
                  )}
                </div>

                <div className="mt-auto pt-4">
                  <div className="border-t border-border/80 pt-4">
                    {doctor.verificationStatus === "pending" && (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          className="flex-1 rounded-xl"
                          disabled={isBusy || !doctor.registrationNumber}
                          title={!doctor.registrationNumber ? "Applicant must submit a registration number first" : undefined}
                          onClick={() => {
                            setApproveTarget(doctor);
                            setApproveBadge(true);
                          }}
                        >
                          {isBusy ? <Spinner /> : <CheckCircle2 className="size-4" />} Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 rounded-xl text-destructive hover:border-destructive/30 hover:bg-destructive/5"
                          disabled={isBusy}
                          onClick={() => {
                            setRejectTarget(doctor);
                            setRejectReason("");
                          }}
                        >
                          <XCircle className="size-4" /> Reject
                        </Button>
                      </div>
                    )}

                    {doctor.verificationStatus === "approved" && (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant={doctor.verificationBadge ? "soft" : "outline"}
                          className="flex-1 rounded-xl"
                          disabled={isBusy}
                          onClick={() =>
                            patchDoctor(
                              doctor,
                              "badge",
                              { verificationBadge: !doctor.verificationBadge },
                              doctor.verificationBadge ? "Badge hidden." : "Verification badge enabled."
                            )
                          }
                        >
                          <Award className="size-4" />
                          {doctor.verificationBadge ? "Badge on · turn off" : "Grant badge"}
                        </Button>
                        {!isSelf && (
                          <Button
                            size="sm"
                            variant="outline"
                            className={cn(
                              "flex-1 rounded-xl",
                              doctor.isActive
                                ? "text-destructive hover:border-destructive/30 hover:bg-destructive/5"
                                : "text-emerald-700 hover:border-emerald-300 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-500/10"
                            )}
                            disabled={isBusy}
                            onClick={() => setSuspendTarget(doctor)}
                          >
                            {doctor.isActive ? <Ban className="size-4" /> : <RotateCcw className="size-4" />}
                            {doctor.isActive ? "Suspend" : "Reactivate"}
                          </Button>
                        )}
                      </div>
                    )}

                    {doctor.verificationStatus === "rejected" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full rounded-xl"
                        disabled={isBusy || !doctor.registrationNumber}
                        onClick={() => {
                          setApproveTarget(doctor);
                          setApproveBadge(true);
                        }}
                      >
                        {isBusy ? <Spinner /> : <CheckCircle2 className="size-4" />} Reconsider &amp; approve
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      <PaginationBar pagination={data?.pagination || null} onPage={setPage} busy={loading} />

      {/* Credential inspection modal */}
      <Modal
        open={Boolean(inspect)}
        onClose={() => setInspect(null)}
        title={inspect ? `Credential review · Dr. ${inspect.name}` : "Credential review"}
        description={
          inspect
            ? `${departmentName(inspect.department)} · ${inspect.designation || "Specialist"} · Applicant since ${formatDate(inspect.createdAt)}`
            : undefined
        }
        size="lg"
        footer={
          inspect ? (
            <>
              <Button variant="outline" onClick={() => setInspect(null)}>
                Close
              </Button>
              {inspect.verificationStatus === "pending" && (
                <>
                  <Button
                    variant="outline"
                    className="text-destructive hover:border-destructive/30 hover:bg-destructive/5"
                    onClick={() => {
                      const target = inspect;
                      setInspect(null);
                      setRejectTarget(target);
                      setRejectReason("");
                    }}
                  >
                    <XCircle className="size-4" /> Reject application
                  </Button>
                  <Button
                    disabled={!inspect.registrationNumber}
                    onClick={() => {
                      const target = inspect;
                      setInspect(null);
                      setApproveTarget(target);
                      setApproveBadge(true);
                    }}
                  >
                    <CheckCircle2 className="size-4" /> Approve specialist
                  </Button>
                </>
              )}
            </>
          ) : null
        }
      >
        {inspect && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-border bg-secondary/35 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Medical registration</p>
                <p className="mt-1.5 font-mono text-[15px] font-bold text-foreground">
                  {inspect.registrationNumber || "Not submitted"}
                </p>
                <p className="mt-2 text-[12px] text-muted-foreground">
                  Issuing authority: <span className="font-semibold text-foreground">{inspect.licenseIssuedBy || "—"}</span>
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-secondary/35 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Practice details</p>
                <p className="mt-1.5 text-[13px] font-bold">{inspect.clinicAffiliation || "Fouad Al-Khateeb Hospital, Cox's Bazar"}</p>
                <p className="mt-1 text-[12px] text-muted-foreground">
                  {inspect.room || "Room not assigned"} · {inspect.location || "Cox's Bazar"}
                </p>
                <p className="mt-1 text-[12px] text-muted-foreground">
                  Fee ৳{Number(inspect.consultationFee || 0).toLocaleString("en-BD")} · Follow-up ৳
                  {Number(inspect.followUpFee || 0).toLocaleString("en-BD")} · {inspect.experienceYears || 0} yrs experience
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Qualifications</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(inspect.qualifications || []).length === 0 ? (
                    <span className="text-[12.5px] text-muted-foreground">None listed.</span>
                  ) : (
                    (inspect.qualifications || []).map((q) => (
                      <span key={q} className="rounded-full border border-border bg-card px-2.5 py-1 text-[11.5px] font-semibold">
                        {q}
                      </span>
                    ))
                  )}
                </div>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Languages &amp; modes</p>
                <p className="mt-2 text-[12.5px] font-semibold">
                  {(inspect.languages || []).join(", ") || "—"}
                </p>
                <p className="mt-1 text-[12px] text-muted-foreground">
                  {[inspect.inPersonAvailable !== false ? "In-Person" : null, inspect.onlineAvailable ? "Online" : null]
                    .filter(Boolean)
                    .join(" · ") || "Consultation modes not set"}
                </p>
              </div>
            </div>

            {inspect.bio && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Professional summary</p>
                <p className="mt-1.5 whitespace-pre-line text-[13.5px] leading-relaxed text-foreground/85">{inspect.bio}</p>
              </div>
            )}

            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Licence / credential document
                </p>
                {inspect.licenseDocument && (
                  <a
                    href={mediaUrl(inspect.licenseDocument)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[12px] font-bold text-primary hover:underline"
                  >
                    Open full size <ExternalLink className="size-3.5" />
                  </a>
                )}
              </div>
              {inspect.licenseDocument ? (
                <div className="overflow-hidden rounded-2xl border border-border bg-secondary/40 p-2">
                  <img
                    src={mediaUrl(inspect.licenseDocument)}
                    alt={`Credential document for Dr. ${inspect.name}`}
                    className="mx-auto max-h-[420px] w-auto rounded-xl object-contain"
                  />
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-border p-8 text-center text-[13px] text-muted-foreground">
                  No licence document was uploaded with this application.
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-primary/15 bg-primary/[0.04] p-4 text-[12px] leading-relaxed text-muted-foreground">
              <p className="font-bold text-primary">Verification checklist</p>
              <ul className="mt-1.5 list-inside list-disc space-y-1">
                <li>Registration number is present and matches the uploaded licence document.</li>
                <li>Qualifications and department are consistent with the declared specialty.</li>
                <li>Approving publishes the specialist in the public directory and unlocks slot publishing.</li>
              </ul>
            </div>
          </div>
        )}
      </Modal>

      {/* Approve confirm */}
      <ConfirmDialog
        open={Boolean(approveTarget)}
        onClose={() => {
          if (!dialogBusy) setApproveTarget(null);
        }}
        onConfirm={confirmApprove}
        title="Approve this specialist?"
        description={
          approveTarget ? (
            <div className="space-y-3">
              <p>
                <strong className="text-foreground">Dr. {approveTarget.name}</strong> ({approveTarget.registrationNumber}) will be
                verified and listed publicly in the {departmentName(approveTarget.department)} department.
              </p>
              <label className="flex items-start gap-2.5 rounded-xl border border-border bg-card p-3 text-[12.5px] font-semibold">
                <input
                  type="checkbox"
                  checked={approveBadge}
                  onChange={(e) => setApproveBadge(e.target.checked)}
                  className="mt-0.5 size-4 accent-[var(--primary)]"
                  disabled={dialogBusy}
                />
                <span>
                  Display the verification badge on the public profile
                  <span className="mt-0.5 block text-[11.5px] font-normal text-muted-foreground">
                    The badge can be toggled at any time from the specialist directory.
                  </span>
                </span>
              </label>
            </div>
          ) : (
            ""
          )
        }
        confirmLabel={dialogBusy ? "Approving…" : "Approve specialist"}
        tone="primary"
        busy={dialogBusy}
      />

      {/* Reject modal */}
      <Modal
        open={Boolean(rejectTarget)}
        onClose={busyId ? () => {} : () => setRejectTarget(null)}
        title="Reject this application?"
        description={
          rejectTarget
            ? `Dr. ${rejectTarget.name} will be notified of the reason and can resubmit updated credentials from profile settings.`
            : undefined
        }
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setRejectTarget(null)} disabled={Boolean(busyId)}>
              Cancel
            </Button>
            <Button
              variant="destructive-solid"
              onClick={confirmReject}
              disabled={Boolean(busyId) || rejectReason.trim().length < 4}
            >
              {busyId ? <Spinner /> : <XCircle className="size-4" />}
              Reject application
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {rejectTarget && (
            <div className="rounded-2xl bg-secondary/45 p-3.5 text-[12.5px]">
              <p className="font-bold">Dr. {rejectTarget.name}</p>
              <p className="mt-0.5 text-muted-foreground">
                {departmentName(rejectTarget.department)} · Registration {rejectTarget.registrationNumber || "not provided"}
              </p>
            </div>
          )}
          <div>
            <label className="field-label" htmlFor="reject-reason">
              Reason for rejection
            </label>
            <textarea
              id="reject-reason"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={4}
              maxLength={400}
              placeholder="e.g. The uploaded licence document is blurry and the registration number could not be verified. Please re-upload a clear copy."
              className="field-textarea"
              disabled={Boolean(busyId)}
            />
            <p className="mt-1 text-right text-[11px] text-muted-foreground">{rejectReason.length}/400</p>
          </div>
        </div>
      </Modal>

      {/* Suspend / reactivate confirm */}
      <ConfirmDialog
        open={Boolean(suspendTarget)}
        onClose={() => {
          if (!dialogBusy) setSuspendTarget(null);
        }}
        onConfirm={confirmToggleActive}
        title={suspendTarget?.isActive ? "Suspend this specialist?" : "Reactivate this specialist?"}
        description={
          suspendTarget ? (
            suspendTarget.isActive ? (
              <p>
                <strong className="text-foreground">Dr. {suspendTarget.name}</strong> will be delisted from the public catalog
                and their patient account will be suspended immediately. Existing appointment records are kept.
              </p>
            ) : (
              <p>
                <strong className="text-foreground">Dr. {suspendTarget.name}</strong> and their linked account will be reactivated,
                restoring their public profile and slot publishing.
              </p>
            )
          ) : (
            ""
          )
        }
        confirmLabel={
          dialogBusy ? "Saving…" : suspendTarget?.isActive ? "Suspend specialist" : "Reactivate specialist"
        }
        tone={suspendTarget?.isActive ? "danger" : "primary"}
        busy={dialogBusy}
      />
    </div>
  );
}

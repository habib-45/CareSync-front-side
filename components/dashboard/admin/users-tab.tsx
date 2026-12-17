"use client";

import * as React from "react";
import {
  AlertCircle,
  Ban,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  ShieldAlert,
  Stethoscope,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { api, errorMessage, mediaUrl } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { departmentName, VERIFICATION_STYLES } from "@/lib/constants";
import { formatDate, initials, titleCase } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton, Spinner } from "@/components/ui/spinner";
import { FilterChip, PaginationBar, Pill } from "@/components/dashboard/admin/shared";
import type { Pagination, Role, User } from "@/lib/types";
import { cn } from "@/lib/utils";

interface AdminUser extends User {
  doctorProfile?: {
    department?: string;
    designation?: string;
    verificationStatus?: "pending" | "approved" | "rejected";
    verified?: boolean;
    verificationBadge?: boolean;
    isActive?: boolean;
    registrationNumber?: string;
    consultationFee?: number;
    ratingAvg?: number;
  } | null;
}

interface UsersResponse {
  success: boolean;
  users: AdminUser[];
  roleCounts: Record<string, number>;
  pagination: Pagination;
}

type RoleFilter = "all" | Role;

const LIMIT = 10;

const ROLE_STYLES: Record<string, { label: string; className: string }> = {
  patient: {
    label: "Patient",
    className: "bg-primary/10 text-primary border-primary/20",
  },
  operator: {
    label: "Operator (Doctor)",
    className: "bg-coral/12 text-coral border-coral/25",
  },
  admin: {
    label: "Administrator",
    className: "bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/25",
  },
};

export function UsersTab() {
  const { user: currentUser, refresh } = useAuth();
  const [role, setRole] = React.useState<RoleFilter>("all");
  const [status, setStatus] = React.useState("");
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [data, setData] = React.useState<UsersResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [reloadKey, setReloadKey] = React.useState(0);
  const [busyId, setBusyId] = React.useState("");
  const [statusTarget, setStatusTarget] = React.useState<AdminUser | null>(null);
  const [roleTarget, setRoleTarget] = React.useState<{ user: AdminUser; nextRole: Role } | null>(null);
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
    const params = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
    if (role !== "all") params.set("role", role);
    if (status) params.set("status", status);
    if (search) params.set("search", search);
    api<UsersResponse>(`/api/admin/users?${params.toString()}`)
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
  }, [role, status, search, page, reloadKey]);

  const reload = () => setReloadKey((k) => k + 1);

  const confirmStatus = async () => {
    if (!statusTarget) return;
    const id = statusTarget.id || statusTarget._id;
    const next = statusTarget.status === "active" ? "suspended" : "active";
    setDialogBusy(true);
    setBusyId(id);
    try {
      const res = await api<{ message: string }>(`/api/admin/users/${id}/status`, {
        method: "PATCH",
        body: { status: next },
      });
      toast.success(res.message);
      setStatusTarget(null);
      reload();
      if (currentUser && String(currentUser.id) === String(id)) void refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDialogBusy(false);
      setBusyId("");
    }
  };

  const confirmRole = async () => {
    if (!roleTarget) return;
    const { user: target, nextRole } = roleTarget;
    const id = target.id || target._id;
    setDialogBusy(true);
    setBusyId(id);
    try {
      const res = await api<{ message: string }>(`/api/admin/users/${id}/role`, {
        method: "PATCH",
        body: { role: nextRole },
      });
      toast.success(res.message);
      setRoleTarget(null);
      reload();
      if (currentUser && String(currentUser.id) === String(id)) void refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDialogBusy(false);
      setBusyId("");
    }
  };

  const roleCounts = data?.roleCounts || {};
  const totalAll = Object.values(roleCounts).reduce((s, n) => s + n, 0);

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "all", label: "All users", count: totalAll },
              { key: "patient", label: "Patients", count: roleCounts.patient || 0 },
              { key: "operator", label: "Operators", count: roleCounts.operator || 0 },
              { key: "admin", label: "Admins", count: roleCounts.admin || 0 },
            ] as { key: RoleFilter; label: string; count: number }[]
          ).map((opt) => (
            <FilterChip
              key={opt.key}
              active={role === opt.key}
              onClick={() => {
                setRole(opt.key);
                setPage(1);
              }}
              count={opt.count}
            >
              {opt.label}
            </FilterChip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="field-select h-10 w-auto min-w-[140px] text-[13px]"
            aria-label="Filter by account status"
          >
            <option value="">Any status</option>
            <option value="active">Active only</option>
            <option value="suspended">Suspended only</option>
          </select>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, email, phone…"
              className="field-input h-10 w-full pl-9 sm:w-64"
              aria-label="Search users"
            />
          </div>
          <Button variant="outline" size="icon-sm" onClick={reload} disabled={loading} aria-label="Refresh users">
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
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : !data || data.users.length === 0 ? (
          <div className="surface-card flex flex-col items-center px-6 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
              <Users className="size-6" />
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold">No users match these filters</h3>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Try clearing the search box or switching the role and status filters.
            </p>
          </div>
        ) : (
          <div className="surface-card overflow-hidden">
            <div className="hidden grid-cols-12 gap-3 border-b border-border bg-secondary/40 px-5 py-3 text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground lg:grid">
              <span className="col-span-4">Account</span>
              <span className="col-span-2">Role</span>
              <span className="col-span-3">Details</span>
              <span className="col-span-1">Joined</span>
              <span className="col-span-2 text-right">Actions</span>
            </div>
            <div className="divide-y divide-border">
              {data.users.map((item) => {
                const id = item.id || item._id;
                const isSelf = Boolean(currentUser && String(currentUser.id) === String(id));
                const suspended = item.status === "suspended";
                const profile = item.doctorProfile;
                const busy = busyId === id;
                const roleStyle = ROLE_STYLES[item.role] || ROLE_STYLES.patient;
                return (
                  <div key={id} className="grid gap-3 px-5 py-4 lg:grid-cols-12 lg:items-center">
                    <div className="flex min-w-0 items-center gap-3 lg:col-span-4">
                      {item.avatar ? (
                        <img
                          src={mediaUrl(item.avatar)}
                          alt=""
                          className={cn("size-11 shrink-0 rounded-full object-cover", suspended && "grayscale")}
                        />
                      ) : (
                        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 text-[13px] font-bold text-primary">
                          {initials(item.name)}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-bold">
                          {item.name}
                          {isSelf && (
                            <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                              You
                            </span>
                          )}
                        </p>
                        <p className="truncate text-[12px] text-muted-foreground">{item.email}</p>
                        <p className="mt-0.5 text-[11.5px] font-semibold text-muted-foreground">
                          {item.phone || "No phone"} · {item.city || "Cox's Bazar"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 lg:col-span-2">
                      <Pill label={roleStyle.label} className={roleStyle.className} />
                      <Pill
                        label={suspended ? "Suspended" : "Active"}
                        className={
                          suspended
                            ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300"
                            : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300"
                        }
                      />
                    </div>

                    <div className="min-w-0 text-[12px] lg:col-span-3">
                      {item.role === "operator" && profile ? (
                        <div className="space-y-0.5">
                          <p className="truncate font-semibold">
                            {departmentName(profile.department)} · {profile.designation || "Specialist"}
                          </p>
                          <p className="truncate text-[11.5px] text-muted-foreground">
                            Reg. {profile.registrationNumber || "—"} · {profile.verificationStatus}
                            {profile.verificationBadge ? " · badge" : ""}
                          </p>
                          {profile.verificationStatus && (
                            <span
                              className={cn(
                                "inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold",
                                (VERIFICATION_STYLES[profile.verificationStatus] || VERIFICATION_STYLES.pending).className
                              )}
                            >
                              {(VERIFICATION_STYLES[profile.verificationStatus] || VERIFICATION_STYLES.pending).label}
                            </span>
                          )}
                        </div>
                      ) : (
                        <p className="truncate text-muted-foreground">
                          {item.provider === "google" ? "Google sign-in" : "Email & password"} ·{" "}
                          {profile === null && item.role === "operator" ? "No specialist profile" : `${(item.savedDoctors || []).length} saved doctor${(item.savedDoctors || []).length === 1 ? "" : "s"}`}
                        </p>
                      )}
                    </div>

                    <div className="text-[12px] font-semibold text-muted-foreground lg:col-span-1">
                      {formatDate(item.createdAt)}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:col-span-2 lg:justify-end">
                      <select
                        value={item.role}
                        disabled={busy || isSelf}
                        onChange={(e) => {
                          const nextRole = e.target.value as Role;
                          if (nextRole === item.role) return;
                          setRoleTarget({ user: item, nextRole });
                        }}
                        className="field-select h-8 w-auto min-w-[108px] rounded-lg text-[12px] font-semibold"
                        aria-label={`Change role for ${item.name}`}
                        title={isSelf ? "You cannot change your own admin role" : "Change role"}
                      >
                        <option value="patient">Patient</option>
                        <option value="operator">Operator</option>
                        <option value="admin">Admin</option>
                      </select>
                      <Button
                        size="xs"
                        variant="outline"
                        className={cn(
                          "rounded-lg",
                          !suspended && !isSelf && "text-destructive hover:border-destructive/30 hover:bg-destructive/5"
                        )}
                        disabled={busy || isSelf}
                        title={isSelf ? "You cannot suspend your own admin account" : undefined}
                        onClick={() => setStatusTarget(item)}
                      >
                        {busy ? <Spinner /> : suspended ? <RotateCcw className="size-3.5" /> : <Ban className="size-3.5" />}
                        {suspended ? "Reactivate" : "Suspend"}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <PaginationBar pagination={data?.pagination || null} onPage={setPage} busy={loading} />

      <ConfirmDialog
        open={Boolean(statusTarget)}
        onClose={() => {
          if (!dialogBusy) setStatusTarget(null);
        }}
        onConfirm={confirmStatus}
        title={statusTarget?.status === "active" ? "Suspend this account?" : "Reactivate this account?"}
        description={
          statusTarget ? (
            statusTarget.status === "active" ? (
              <p>
                <strong className="text-foreground">{statusTarget.name}</strong> ({statusTarget.email}) will be signed out and
                blocked from signing in. Any linked doctor profile will be delisted from the public catalog.
              </p>
            ) : (
              <p>
                <strong className="text-foreground">{statusTarget.name}</strong> ({statusTarget.email}) will regain access to
                CareSync with their existing role ({titleCase(statusTarget.role)}).
              </p>
            )
          ) : (
            ""
          )
        }
        confirmLabel={dialogBusy ? "Saving…" : statusTarget?.status === "active" ? "Suspend account" : "Reactivate account"}
        tone={statusTarget?.status === "active" ? "danger" : "primary"}
        busy={dialogBusy}
      />

      <ConfirmDialog
        open={Boolean(roleTarget)}
        onClose={() => {
          if (!dialogBusy) setRoleTarget(null);
        }}
        onConfirm={confirmRole}
        title="Change this user's role?"
        description={
          roleTarget ? (
            <div className="space-y-2">
              <p>
                Change <strong className="text-foreground">{roleTarget.user.name}</strong> from{" "}
                <strong className="text-foreground">{titleCase(roleTarget.user.role)}</strong> to{" "}
                <strong className="text-foreground">{titleCase(roleTarget.nextRole)}</strong>.
              </p>
              {roleTarget.nextRole === "operator" && (
                <p className="flex items-start gap-2 rounded-xl bg-secondary/50 p-2.5 text-[12px]">
                  <Stethoscope className="mt-0.5 size-3.5 shrink-0 text-coral" />
                  A specialist profile will be created (pending verification) so they can configure their practice and publish
                  slots after approval.
                </p>
              )}
              {roleTarget.user.role === "operator" && roleTarget.nextRole !== "operator" && (
                <p className="flex items-start gap-2 rounded-xl bg-secondary/50 p-2.5 text-[12px]">
                  <ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-coral" />
                  Their specialist profile will be deactivated and delisted from the public catalog.
                </p>
              )}
              {roleTarget.nextRole === "admin" && (
                <p className="flex items-start gap-2 rounded-xl bg-secondary/50 p-2.5 text-[12px]">
                  <Shield className="mt-0.5 size-3.5 shrink-0 text-violet-500" />
                  Admins can verify doctors, manage users, audit payments and view all platform data.
                </p>
              )}
            </div>
          ) : (
            ""
          )
        }
        confirmLabel={dialogBusy ? "Updating…" : "Change role"}
        tone={roleTarget?.nextRole === "admin" ? "danger" : "primary"}
        busy={dialogBusy}
      />
    </div>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BadgeCheck,
  Camera,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileBadge,
  ImagePlus,
  Lock,
  LogOut,
  Mail,
  MapPin,
  RefreshCw,
  Save,
  ShieldAlert,
  Stethoscope,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { api, errorMessage, mediaUrl } from "@/lib/api";
import { roleHome, useAuth } from "@/lib/auth-context";
import { DEPARTMENTS, departmentName, VERIFICATION_STYLES } from "@/lib/constants";
import { formatDate, initials } from "@/lib/format";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { PageLoader, Spinner } from "@/components/ui/spinner";
import type { DoctorProfile, User } from "@/lib/types";
import { cn } from "@/lib/utils";

interface UpdateMeResponse {
  success: boolean;
  message: string;
  user: User;
  doctorProfile: DoctorProfile | null;
}

interface AvatarResponse {
  success: boolean;
  message: string;
  avatar: string;
  user: User;
}

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("That file is not a valid image."));
      img.onload = () => {
        const maxSide = 512;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Image processing is not supported in this browser."));
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function splitList(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 20);
}

export function ProfileClient() {
  const router = useRouter();
  const { user, doctorProfile, loading, logout, updateUser, setDoctorProfile, refresh } = useAuth();

  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [city, setCity] = React.useState("");
  const [address, setAddress] = React.useState("");
  const [bio, setBio] = React.useState("");

  // Operator-only specialist fields
  const [department, setDepartment] = React.useState("general-medicine");
  const [designation, setDesignation] = React.useState("");
  const [room, setRoom] = React.useState("");
  const [experienceYears, setExperienceYears] = React.useState("0");
  const [consultationFee, setConsultationFee] = React.useState("0");
  const [followUpFee, setFollowUpFee] = React.useState("0");
  const [qualifications, setQualifications] = React.useState("");
  const [languages, setLanguages] = React.useState("");
  const [conditionsTreated, setConditionsTreated] = React.useState("");
  const [registrationNumber, setRegistrationNumber] = React.useState("");
  const [licenseIssuedBy, setLicenseIssuedBy] = React.useState("");
  const [licenseDocument, setLicenseDocument] = React.useState("");
  const [availabilityNote, setAvailabilityNote] = React.useState("");
  const [onlineAvailable, setOnlineAvailable] = React.useState(false);
  const [inPersonAvailable, setInPersonAvailable] = React.useState(true);

  const [hydrated, setHydrated] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [formError, setFormError] = React.useState("");
  const [uploading, setUploading] = React.useState(false);
  const [removingAvatar, setRemovingAvatar] = React.useState(false);
  const [lightboxOpen, setLightboxOpen] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?next=/profile");
    }
  }, [loading, user, router]);

  React.useEffect(() => {
    if (!user) return;
    setName(user.name || "");
    setPhone(user.phone || "");
    setCity(user.city || "Cox's Bazar");
    setAddress(user.address || "");
    setBio(user.bio || "");
    if (user.role === "operator" && doctorProfile && !hydrated) {
      setDepartment(doctorProfile.department || "general-medicine");
      setDesignation(doctorProfile.designation || "");
      setRoom(doctorProfile.room || "");
      setExperienceYears(String(doctorProfile.experienceYears ?? 0));
      setConsultationFee(String(doctorProfile.consultationFee ?? 0));
      setFollowUpFee(String(doctorProfile.followUpFee ?? 0));
      setQualifications((doctorProfile.qualifications || []).join(", "));
      setLanguages((doctorProfile.languages || []).join(", "));
      setConditionsTreated((doctorProfile.conditionsTreated || []).join(", "));
      setRegistrationNumber(doctorProfile.registrationNumber || "");
      setLicenseIssuedBy(doctorProfile.licenseIssuedBy || "");
      setLicenseDocument(doctorProfile.licenseDocument || "");
      setAvailabilityNote(doctorProfile.availabilityNote || "");
      setOnlineAvailable(Boolean(doctorProfile.onlineAvailable));
      setInPersonAvailable(doctorProfile.inPersonAvailable !== false);
      setHydrated(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, doctorProfile, loading]);

  if (loading || !user) {
    return <PageLoader label="Loading your profile…" />;
  }

  const isOperator = user.role === "operator" && Boolean(doctorProfile);
  const avatarSrc = mediaUrl(user.avatar);

  const handleAvatarFile = async (file: File | null | undefined) => {
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp)$/i.test(file.type)) {
      toast.error("Please choose a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error("That photo is larger than 8 MB. Please choose a smaller image.");
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await compressImage(file);
      const res = await api<AvatarResponse>("/api/users/me/avatar", {
        method: "POST",
        body: { image: dataUrl },
      });
      updateUser({ avatar: res.avatar });
      toast.success(res.message || "Avatar updated.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removeAvatar = async () => {
    setRemovingAvatar(true);
    try {
      const res = await api<UpdateMeResponse>("/api/users/me", {
        method: "PUT",
        body: { avatar: "" },
      });
      updateUser({ avatar: "" });
      toast.success("Profile photo removed.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setRemovingAvatar(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError("");

    if (name.trim().length < 2) {
      setFormError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (isOperator) {
      if (designation.trim().length < 2) {
        setFormError("Please enter your professional designation.");
        return;
      }
      if (!doctorProfile || !doctorProfile.department) {
        setFormError("Please choose your department.");
        return;
      }
      if (!inPersonAvailable && !onlineAvailable) {
        setFormError("Enable at least one consultation mode (In-Person or Online).");
        return;
      }
      const fee = Number(consultationFee);
      if (!Number.isFinite(fee) || fee < 0) {
        setFormError("Consultation fee must be a valid non-negative number.");
        return;
      }
      const exp = Number(experienceYears);
      if (!Number.isFinite(exp) || exp < 0 || exp > 70) {
        setFormError("Years of experience must be between 0 and 70.");
        return;
      }
    }

    setSaving(true);
    try {
      const body: Record<string, unknown> = {
        name: name.trim(),
        phone: phone.trim(),
        city: city.trim(),
        address: address.trim(),
        bio: bio.trim(),
      };
      if (isOperator) {
        Object.assign(body, {
          department,
          designation: designation.trim(),
          room: room.trim(),
          experienceYears: Number(experienceYears) || 0,
          consultationFee: Number(consultationFee) || 0,
          followUpFee: Number(followUpFee) || 0,
          qualifications: splitList(qualifications),
          languages: splitList(languages),
          conditionsTreated: splitList(conditionsTreated),
          registrationNumber: registrationNumber.trim(),
          licenseIssuedBy: licenseIssuedBy.trim(),
          licenseDocument: licenseDocument.trim(),
          availabilityNote: availabilityNote.trim(),
          onlineAvailable,
          inPersonAvailable,
        });
      }
      const res = await api<UpdateMeResponse>("/api/users/me", { method: "PUT", body });
      updateUser(res.user);
      if (res.doctorProfile) setDoctorProfile(res.doctorProfile);
      setHydrated(false);
      toast.success(res.message || "Profile updated successfully.");
      void refresh();
    } catch (err) {
      const msg = errorMessage(err);
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const verification = doctorProfile?.verificationStatus || "pending";
  const verificationStyle = VERIFICATION_STYLES[verification] || VERIFICATION_STYLES.pending;
  const licenseDirty =
    isOperator &&
    doctorProfile &&
    (registrationNumber.trim() !== (doctorProfile.registrationNumber || "") ||
      licenseDocument.trim() !== (doctorProfile.licenseDocument || ""));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
      <DashboardPageHeader
        eyebrow="Account settings"
        title="Profile settings"
        subtitle="Keep your contact details, photo and (for doctors) professional credentials up to date. Changes here appear across CareSync immediately."
        action={
          <>
            <Button render={<Link href={roleHome(user.role)} />} variant="outline" className="rounded-xl">
              Back to dashboard
            </Button>
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => {
                logout();
                toast.success("Signed out safely.");
                router.push("/");
              }}
            >
              <LogOut className="size-4" /> Sign out
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
        {/* Left: avatar card */}
        <aside className="space-y-4">
          <section className="surface-card p-5 text-center">
            <div className="relative mx-auto size-32">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={`${user.name} profile photo`}
                  className="size-32 rounded-full border-4 border-card object-cover shadow-[var(--shadow-card)]"
                />
              ) : (
                <span className="grid size-32 place-items-center rounded-full bg-primary/10 font-display text-4xl font-semibold text-primary">
                  {initials(user.name)}
                </span>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                aria-label="Change profile photo"
                className="absolute bottom-1 right-1 grid size-10 place-items-center rounded-full border-2 border-card bg-coral text-white shadow-lg transition hover:scale-105 disabled:opacity-70"
              >
                {uploading ? <Spinner /> : <Camera className="size-4" />}
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(e) => void handleAvatarFile(e.target.files?.[0])}
            />

            <h2 className="mt-3 font-display text-xl font-semibold leading-tight tracking-[-0.02em]">{user.name}</h2>
            <p className="mt-0.5 truncate text-[12.5px] font-semibold text-muted-foreground">{user.email}</p>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
              <span className="rounded-full border border-primary/20 bg-primary/8 px-2.5 py-0.5 text-[11px] font-bold capitalize text-primary">
                {user.role === "operator" ? "Doctor (Operator)" : user.role}
              </span>
              <span
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                  user.status === "suspended"
                    ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300"
                )}
              >
                {user.status === "suspended" ? "Suspended" : "Active"}
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? <Spinner /> : <ImagePlus className="size-4" />}
                {uploading ? "Uploading photo…" : "Upload new photo"}
              </Button>
              {avatarSrc && (
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" className="flex-1 rounded-xl" onClick={() => setLightboxOpen(true)}>
                    <Eye className="size-4" /> View
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex-1 rounded-xl text-destructive hover:bg-destructive/10"
                    onClick={removeAvatar}
                    disabled={removingAvatar}
                  >
                    {removingAvatar ? <Spinner /> : <Trash2 className="size-4" />} Remove
                  </Button>
                </div>
              )}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
              JPG, PNG or WebP up to 8 MB. Images are resized to 512 px in your browser and uploaded through the secure
              avatar endpoint (ImgBB CDN when configured).
            </p>
          </section>

          <section className="surface-card p-5 text-[12.5px]">
            <p className="flex items-center gap-2 font-bold">
              <Mail className="size-4 text-primary" /> Sign-in details
            </p>
            <dl className="mt-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">Email</dt>
                <dd className="truncate font-semibold">{user.email}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">Provider</dt>
                <dd className="font-semibold capitalize">{user.provider === "google" ? "Google OAuth" : "Email & password"}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">Member since</dt>
                <dd className="font-semibold">{formatDate(user.createdAt)}</dd>
              </div>
            </dl>
            <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-secondary/50 p-2.5 text-[11.5px] leading-relaxed text-muted-foreground">
              <Lock className="mt-0.5 size-3.5 shrink-0" /> Email and role changes are managed by hospital administration.
            </p>
          </section>

          {isOperator && doctorProfile && (
            <section className="surface-card p-5">
              <p className="flex items-center gap-2 text-[12.5px] font-bold">
                <BadgeCheck className="size-4 text-primary" /> Verification status
              </p>
              <span
                className={cn(
                  "mt-2.5 inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold",
                  verificationStyle.className
                )}
              >
                {verificationStyle.label}
              </span>
              {doctorProfile.verificationStatus === "approved" && (
                <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
                  Your profile is live in the public directory
                  {doctorProfile.verificationBadge ? " with a verification badge." : "."}
                </p>
              )}
              {doctorProfile.verificationStatus === "pending" && (
                <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
                  An administrator is reviewing your credentials. Slot publishing unlocks once approved.
                </p>
              )}
              {doctorProfile.verificationStatus === "rejected" && (
                <p className="mt-2 text-[11.5px] leading-relaxed text-rose-700 dark:text-rose-300">
                  {doctorProfile.rejectionReason || "Your application needs corrections. Update your details below to resubmit."}
                </p>
              )}
            </section>
          )}
        </aside>

        {/* Right: forms */}
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {formError && (
            <div role="alert" className="flex items-start gap-2 rounded-2xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-[13px] font-semibold text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" /> {formError}
            </div>
          )}

          <section className="surface-card p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold tracking-[-0.02em]">
                  <UserRound className="size-5 text-primary" /> Personal information
                </h2>
                <p className="mt-1 text-[12.5px] text-muted-foreground">
                  Used on appointment records, receipts and prescriptions.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="pf-name">
                  Full name
                </label>
                <input
                  id="pf-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="field-input"
                  placeholder="e.g. Farhan Chowdhury"
                  maxLength={80}
                  disabled={saving}
                  required
                />
              </div>
              <div>
                <label className="field-label" htmlFor="pf-phone">
                  Phone number
                </label>
                <input
                  id="pf-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="field-input"
                  placeholder="+880 1XXX XXXXXX"
                  maxLength={24}
                  disabled={saving}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="pf-city">
                  City / town
                </label>
                <input
                  id="pf-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="field-input"
                  placeholder="Cox's Bazar"
                  maxLength={80}
                  disabled={saving}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="pf-address">
                  Street address
                </label>
                <input
                  id="pf-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="field-input"
                  placeholder="House, road, area"
                  maxLength={200}
                  disabled={saving}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="field-label" htmlFor="pf-bio">
                  {isOperator ? "Professional summary (shown on your public profile)" : "About you (optional)"}
                </label>
                <textarea
                  id="pf-bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={isOperator ? 4 : 3}
                  maxLength={isOperator ? 1500 : 600}
                  placeholder={
                    isOperator
                      ? "Clinical interests, approach to patient care, training highlights…"
                      : "Anything your care team should know (optional)."
                  }
                  className="field-textarea"
                  disabled={saving}
                />
                <p className="mt-1 text-right text-[11px] text-muted-foreground">
                  {bio.length}/{isOperator ? 1500 : 600}
                </p>
              </div>
            </div>
          </section>

          {isOperator && doctorProfile && (
            <>
              <section className="surface-card p-5 sm:p-6">
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold tracking-[-0.02em]">
                  <Stethoscope className="size-5 text-coral" /> Practice details
                </h2>
                <p className="mt-1 text-[12.5px] text-muted-foreground">
                  These fields power your public specialist profile, booking calendar and consultation fees.
                </p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="field-label" htmlFor="pf-dept">
                      Department
                    </label>
                    <select
                      id="pf-dept"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="field-select"
                      disabled={saving}
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d.slug} value={d.slug}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="field-label" htmlFor="pf-designation">
                      Designation
                    </label>
                    <input
                      id="pf-designation"
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      className="field-input"
                      placeholder="e.g. Consultant Cardiologist"
                      maxLength={120}
                      disabled={saving}
                      required
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="pf-room">
                      Room / chamber
                    </label>
                    <input
                      id="pf-room"
                      value={room}
                      onChange={(e) => setRoom(e.target.value)}
                      className="field-input"
                      placeholder="e.g. Room 304, OPD Block B"
                      maxLength={80}
                      disabled={saving}
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="pf-exp">
                      Years of experience
                    </label>
                    <input
                      id="pf-exp"
                      type="number"
                      min={0}
                      max={70}
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value)}
                      className="field-input"
                      disabled={saving}
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="pf-fee">
                      Consultation fee (BDT)
                    </label>
                    <input
                      id="pf-fee"
                      type="number"
                      min={0}
                      max={100000}
                      value={consultationFee}
                      onChange={(e) => setConsultationFee(e.target.value)}
                      className="field-input"
                      disabled={saving}
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="pf-followup">
                      Follow-up fee (BDT)
                    </label>
                    <input
                      id="pf-followup"
                      type="number"
                      min={0}
                      max={100000}
                      value={followUpFee}
                      onChange={(e) => setFollowUpFee(e.target.value)}
                      className="field-input"
                      disabled={saving}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="field-label" htmlFor="pf-avail">
                      Availability note (shown on your profile)
                    </label>
                    <input
                      id="pf-avail"
                      value={availabilityNote}
                      onChange={(e) => setAvailabilityNote(e.target.value)}
                      className="field-input"
                      placeholder="e.g. OPD Sunday–Thursday evenings · Online consults Friday mornings"
                      maxLength={300}
                      disabled={saving}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <p className="field-label">Consultation modes offered</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-border bg-card px-3.5 py-3 text-[13px] font-semibold transition hover:border-primary/30">
                        <input
                          type="checkbox"
                          checked={inPersonAvailable}
                          onChange={(e) => setInPersonAvailable(e.target.checked)}
                          className="size-4 accent-[var(--primary)]"
                          disabled={saving}
                        />
                        In-Person consultations at the hospital
                      </label>
                      <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-border bg-card px-3.5 py-3 text-[13px] font-semibold transition hover:border-primary/30">
                        <input
                          type="checkbox"
                          checked={onlineAvailable}
                          onChange={(e) => setOnlineAvailable(e.target.checked)}
                          className="size-4 accent-[var(--primary)]"
                          disabled={saving}
                        />
                        Online video consultations
                      </label>
                    </div>
                  </div>
                </div>
              </section>

              <section className="surface-card p-5 sm:p-6">
                <h2 className="font-display text-xl font-semibold tracking-[-0.02em]">Clinical profile</h2>
                <p className="mt-1 text-[12.5px] text-muted-foreground">
                  Separate list items with commas. These appear on your public specialist profile and help patients find you.
                </p>
                <div className="mt-5 space-y-4">
                  <div>
                    <label className="field-label" htmlFor="pf-quals">
                      Qualifications / degrees
                    </label>
                    <input
                      id="pf-quals"
                      value={qualifications}
                      onChange={(e) => setQualifications(e.target.value)}
                      className="field-input"
                      placeholder="MBBS, FCPS (Cardiology), MD"
                      disabled={saving}
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="pf-langs">
                      Languages spoken
                    </label>
                    <input
                      id="pf-langs"
                      value={languages}
                      onChange={(e) => setLanguages(e.target.value)}
                      className="field-input"
                      placeholder="Bengali, English, Chittagonian"
                      disabled={saving}
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="pf-conditions">
                      Conditions treated
                    </label>
                    <input
                      id="pf-conditions"
                      value={conditionsTreated}
                      onChange={(e) => setConditionsTreated(e.target.value)}
                      className="field-input"
                      placeholder="Hypertension, Chest pain, Arrhythmia"
                      disabled={saving}
                    />
                  </div>
                </div>
              </section>

              <section className="surface-card p-5 sm:p-6">
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold tracking-[-0.02em]">
                  <FileBadge className="size-5 text-primary" /> Licence &amp; credentials
                </h2>
                <p className="mt-1 text-[12.5px] text-muted-foreground">
                  Inspected by hospital administrators before your profile is verified. All seeded demo doctors are affiliated
                  with Fouad Al-Khateeb Hospital, Cox&apos;s Bazar.
                </p>

                {licenseDirty && doctorProfile.verificationStatus === "approved" && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-[12.5px] leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                    <ShieldAlert className="mt-0.5 size-4 shrink-0" />
                    <span>
                      You changed your registration number or licence document. Saving will reset your verification status to{" "}
                      <strong>Pending review</strong> until an administrator re-approves it, and your profile will be hidden
                      from the public directory in the meantime.
                    </span>
                  </div>
                )}

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="field-label" htmlFor="pf-reg">
                      BMDC / medical registration number
                    </label>
                    <input
                      id="pf-reg"
                      value={registrationNumber}
                      onChange={(e) => setRegistrationNumber(e.target.value)}
                      className="field-input"
                      placeholder="e.g. BMDC-A-12345"
                      maxLength={60}
                      disabled={saving}
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="pf-issuer">
                      Issuing authority
                    </label>
                    <input
                      id="pf-issuer"
                      value={licenseIssuedBy}
                      onChange={(e) => setLicenseIssuedBy(e.target.value)}
                      className="field-input"
                      placeholder="Bangladesh Medical & Dental Council"
                      maxLength={160}
                      disabled={saving}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="field-label" htmlFor="pf-license">
                      Licence document link
                    </label>
                    <input
                      id="pf-license"
                      value={licenseDocument}
                      onChange={(e) => setLicenseDocument(e.target.value)}
                      className="field-input"
                      placeholder="https://… or /credentials/sample-license.svg"
                      maxLength={600}
                      disabled={saving}
                    />
                    <p className="mt-1 text-[11.5px] text-muted-foreground">
                      Paste a link to a clear scan or photo of your practising licence. Administrators open this document during
                      credential review.
                    </p>
                    {licenseDocument.trim() && (
                      <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-border bg-secondary/35 p-3">
                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-semibold">{licenseDocument}</p>
                          <p className="text-[11px] text-muted-foreground">Current credential preview</p>
                        </div>
                        <a
                          href={mediaUrl(licenseDocument.trim())}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 text-[12px] font-bold text-primary hover:underline"
                        >
                          Open <ExternalLink className="size-3.5" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </>
          )}

          {!isOperator && (
            <section className="surface-card p-5 text-[12.5px] leading-relaxed text-muted-foreground sm:p-6">
              <p className="flex items-center gap-2 font-bold text-foreground">
                <CheckCircle2 className="size-4 text-primary" /> Want to practise on CareSync?
              </p>
              <p className="mt-1.5">
                Doctors and clinic operators join through the{" "}
                <Link href="/register" className="font-bold text-primary hover:underline">
                  operator registration
                </Link>{" "}
                flow. Hospital administrators review credentials before a specialist is listed publicly.
              </p>
            </section>
          )}

          <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card/95 px-4 py-3 shadow-[var(--shadow-lift)] backdrop-blur">
            <p className="text-[12px] font-semibold text-muted-foreground">
              {isOperator
                ? `Editing ${departmentName(doctorProfile?.department)} profile · ${doctorProfile?.name ? "Dr. " + doctorProfile.name : user.name}`
                : "Changes apply to all future bookings and receipts."}
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-xl"
                onClick={() => {
                  setHydrated(false);
                  void refresh();
                  toast.info("Reverted to your saved profile.");
                }}
                disabled={saving}
              >
                <RefreshCw className="size-4" /> Reset
              </Button>
              <Button type="submit" className="rounded-xl" disabled={saving}>
                {saving ? <Spinner /> : <Save className="size-4" />}
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </div>
        </form>
      </div>

      <Modal
        open={lightboxOpen && Boolean(avatarSrc)}
        onClose={() => setLightboxOpen(false)}
        title="Profile photo"
        description={`${user.name} · ${user.email}`}
        size="md"
        footer={
          <Button variant="outline" onClick={() => setLightboxOpen(false)}>
            Close
          </Button>
        }
      >
        {avatarSrc && (
          <div className="flex justify-center">
            <img src={avatarSrc} alt={`${user.name} profile photo`} className="max-h-[60svh] rounded-2xl object-contain" />
          </div>
        )}
      </Modal>
    </div>
  );
}

import { formatDate, formatDateLong, formatTime, titleCase } from "@/lib/format";
import { departmentName } from "@/lib/constants";
import type { Appointment, Payment } from "@/lib/types";

/** jsPDF's built-in fonts do not support the Bengali taka sign, so PDFs use "BDT". */
function bdt(value: number | string | undefined | null): string {
  return `BDT ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Number(value || 0))}`;
}

function safeFilePart(value: string): string {
  return value.replace(/[^a-z0-9-_]+/gi, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}

const PINE: [number, number, number] = [15, 76, 69];
const PINE_DARK: [number, number, number] = [11, 58, 53];
const INK: [number, number, number] = [16, 42, 39];
const MUTED: [number, number, number] = [93, 113, 108];
const LINE: [number, number, number] = [224, 230, 223];
const MINT: [number, number, number] = [217, 240, 229];
const CORAL: [number, number, number] = [232, 106, 74];

function drawHeader(doc: import("jspdf").jsPDF, title: string, subtitle: string) {
  const width = doc.internal.pageSize.getWidth();
  doc.setFillColor(...PINE);
  doc.rect(0, 0, width, 108, "F");
  doc.setFillColor(...CORAL);
  doc.roundedRect(40, 34, 26, 26, 7, 7, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.text("+", 53, 53.5, { align: "center" });

  doc.setFontSize(17);
  doc.text("CareSync", 76, 47);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(200, 235, 222);
  doc.text("Fouad Al-Khateeb Hospital, Cox's Bazar", 76, 58);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  doc.text(title.toUpperCase(), width - 40, 46, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(200, 235, 222);
  doc.text(subtitle, width - 40, 57, { align: "right" });
}

function drawFooter(doc: import("jspdf").jsPDF, note: string) {
  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.6);
  doc.line(40, height - 62, width - 40, height - 62);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text(note, 40, height - 48, { maxWidth: width - 80 });
  doc.text("Hospital Road, Kolatoli, Cox's Bazar 4700, Bangladesh  |  +880 341 523 100  |  support@caresynchealth.com", 40, height - 30, {
    maxWidth: width - 80,
  });
  doc.setTextColor(...PINE);
  doc.setFont("helvetica", "bold");
  doc.text("CareSync", width - 40, height - 30, { align: "right" });
}

function keyValueRows(
  doc: import("jspdf").jsPDF,
  x: number,
  y: number,
  width: number,
  rows: [string, string][]
): number {
  let cursor = y;
  for (const [label, value] of rows) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    doc.text(label, x, cursor);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(...INK);
    doc.text(value, x + width, cursor, { align: "right", maxWidth: width - 80 });
    cursor += 17;
  }
  return cursor;
}

export interface ReceiptInput {
  payment?: Payment | null;
  bookingRef?: string;
  transactionId?: string;
  amount?: number;
  doctorName?: string;
  department?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  mode?: string;
  patientName?: string;
  status?: string;
  paidAt?: string;
}

export async function downloadPaymentReceipt(input: ReceiptInput): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const width = doc.internal.pageSize.getWidth();
  const p = input.payment;

  const bookingRef = p?.bookingRef || input.bookingRef || "—";
  const txnId = p?.transactionId || input.transactionId || "—";
  const amount = Number(p?.amount ?? input.amount ?? 0);
  const status = p?.status || input.status || "paid";
  const paidAt = p?.paidAt || input.paidAt || new Date().toISOString();
  const doctorName = p?.doctorName || input.doctorName || "—";
  const department = p?.department || input.department || "";
  const mode = p?.gateway === "sslcommerz" ? "SSLCommerz Sandbox" : p?.gateway === "demo" ? "CareSync Sandbox (Demo)" : "CareSync Sandbox";

  drawHeader(doc, "Payment Receipt", `Receipt issued ${formatDate(paidAt)}`);

  // Amount hero
  doc.setFillColor(246, 249, 247);
  doc.roundedRect(40, 132, width - 80, 74, 10, 10, "F");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text("TOTAL AMOUNT PAID", 58, 154);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(23);
  doc.setTextColor(...PINE);
  doc.text(bdt(amount), 58, 184);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...PINE);
  const badgeW = 96;
  doc.setFillColor(...MINT);
  doc.roundedRect(width - 58 - badgeW, 149, badgeW, 24, 12, 12, "F");
  doc.text(titleCase(status).toUpperCase(), width - 58 - badgeW / 2, 164.5, { align: "center" });

  // Booking summary
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(...INK);
  doc.text("Consultation summary", 40, 236);

  const summaryRows: [string, string][] = [
    ["Booking reference", bookingRef],
    ["Specialist", `Dr. ${doctorName}`],
    ["Department", departmentName(department)],
    ["Consultation date", input.date ? `${formatDateLong(input.date)}${input.startTime ? `, ${formatTime(input.startTime)}${input.endTime ? ` - ${formatTime(input.endTime)}` : ""}` : ""}` : "See booking dashboard"],
    ["Mode", input.mode || "Consultation"],
    ["Patient", input.patientName || p?.patientName || "—"],
  ];
  const yAfterSummary = keyValueRows(doc, 40, 256, width - 80, summaryRows);
  doc.setDrawColor(...LINE);
  doc.line(40, yAfterSummary - 6, width - 40, yAfterSummary - 6);

  // Payment details
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(...INK);
  doc.text("Payment details", 40, yAfterSummary + 16);

  const paymentRows: [string, string][] = [
    ["Transaction ID", txnId],
    ["Payment gateway", mode],
    ["Gateway transaction / validation ID", p?.valId || "—"],
    ["Bank transaction ID", p?.bankTransactionId || "—"],
    ["Payment method", p?.cardType || (p?.gateway === "demo" ? "SANDBOX" : "—")],
    ["Paid on", formatDate(paidAt)],
    ["Currency", p?.currency || "BDT"],
  ];
  const yAfterPayment = keyValueRows(doc, 40, yAfterSummary + 36, width - 80, paymentRows);

  // Total line
  doc.setFillColor(...PINE);
  doc.roundedRect(40, yAfterPayment + 6, width - 80, 38, 9, 9, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text("Amount paid", 56, yAfterPayment + 29.5);
  doc.setFontSize(12);
  doc.text(bdt(amount), width - 56, yAfterPayment + 29.5, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text(
    "This receipt confirms a consultation payment recorded by CareSync for Fouad Al-Khateeb Hospital, Cox's Bazar. Please keep it for your records. Refund and rescheduling requests are handled by the hospital support desk.",
    40,
    yAfterPayment + 68,
    { maxWidth: width - 80, lineHeightFactor: 1.5 }
  );

  drawFooter(
    doc,
    "CareSync is an academic telehealth demonstration project. Seeded or sandbox transactions do not represent real money movement."
  );

  doc.save(`CareSync-Receipt-${safeFilePart(bookingRef)}.pdf`);
}

export async function downloadPrescriptionPdf(appointment: Appointment): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();

  const profile = typeof appointment.doctorProfile === "object" && appointment.doctorProfile ? appointment.doctorProfile : null;
  const prescription = appointment.prescription;
  if (!prescription) return;

  drawHeader(doc, "Digital Prescription", `Issued ${formatDate(prescription.issuedAt || appointment.completedAt || appointment.createdAt)}`);

  // Doctor block
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...INK);
  doc.text(`Dr. ${appointment.doctorName}`, 40, 140);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text(
    `${profile?.designation || departmentName(appointment.department)}  |  ${departmentName(appointment.department)}`,
    40,
    154
  );
  doc.text(
    `${profile?.registrationNumber ? `BMDC Reg. ${profile.registrationNumber}` : "Registration verified by CareSync"}  |  ${profile?.clinicAffiliation || "Fouad Al-Khateeb Hospital, Cox's Bazar"}`,
    40,
    166
  );
  doc.text(profile?.room || "Specialist OPD, Fouad Al-Khateeb Hospital", 40, 178);

  // Patient block
  doc.setFillColor(246, 249, 247);
  doc.roundedRect(width - 250, 124, 210, 62, 9, 9, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text("PATIENT", width - 236, 142);
  doc.setFontSize(10.5);
  doc.setTextColor(...INK);
  doc.text(appointment.patientName, width - 236, 156, { maxWidth: 182 });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  const demoLine = [
    appointment.patientAge ? `Age ${appointment.patientAge}` : "",
    appointment.patientGender ? titleCase(appointment.patientGender) : "",
    formatDate(appointment.date),
  ]
    .filter(Boolean)
    .join("  |  ");
  doc.text(demoLine, width - 236, 172);

  doc.setDrawColor(...LINE);
  doc.line(40, 198, width - 40, 198);

  // Visit meta
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text(`Booking Ref: ${appointment.bookingRef}`, 40, 214);
  doc.text(`Mode: ${appointment.mode}`, width - 40, 214, { align: "right" });
  doc.text(`Presenting concern: ${appointment.reason}`, 40, 228, { maxWidth: width - 80 });

  // Diagnosis
  let cursor = 258;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...PINE);
  doc.text("DIAGNOSIS / CLINICAL IMPRESSION", 40, cursor);
  cursor += 17;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(...INK);
  const diagnosisLines = doc.splitTextToSize(prescription.diagnosis, width - 80);
  doc.text(diagnosisLines, 40, cursor);
  cursor += diagnosisLines.length * 14 + 14;

  // Rx symbol
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.setTextColor(...CORAL);
  doc.text("Rx", 40, cursor);
  cursor += 8;

  // Medications
  const meds = prescription.medications || [];
  if (meds.length > 0) {
    // header row
    doc.setFillColor(...PINE);
    doc.roundedRect(40, cursor, width - 80, 22, 5, 5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text("MEDICATION", 50, cursor + 14);
    doc.text("DOSAGE", 210, cursor + 14);
    doc.text("FREQUENCY", 290, cursor + 14);
    doc.text("DURATION", 425, cursor + 14);
    cursor += 22;

    meds.forEach((med, index) => {
      const instructions = med.instructions ? doc.splitTextToSize(`Instructions: ${med.instructions}`, width - 104) : [];
      const rowHeight = 30 + instructions.length * 11;
      if (cursor + rowHeight > height - 150) {
        doc.addPage();
        cursor = 60;
      }
      if (index % 2 === 0) {
        doc.setFillColor(249, 250, 248);
        doc.rect(40, cursor, width - 80, rowHeight, "F");
      }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.2);
      doc.setTextColor(...INK);
      doc.text(med.name || "—", 50, cursor + 14, { maxWidth: 150 });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.8);
      doc.setTextColor(...MUTED);
      doc.text(med.dosage || "—", 210, cursor + 14, { maxWidth: 74 });
      doc.text(med.frequency || "—", 290, cursor + 14, { maxWidth: 126 });
      doc.text(med.duration || "—", 425, cursor + 14, { maxWidth: width - 470 });
      if (instructions.length) {
        doc.setFontSize(8.3);
        doc.text(instructions, 50, cursor + 28, { lineHeightFactor: 1.3 });
      }
      doc.setDrawColor(...LINE);
      doc.setLineWidth(0.4);
      doc.line(40, cursor + rowHeight, width - 40, cursor + rowHeight);
      cursor += rowHeight;
    });
    cursor += 16;
  }

  // Advice
  if (prescription.advice) {
    if (cursor > height - 230) {
      doc.addPage();
      cursor = 60;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...PINE);
    doc.text("ADVICE & FOLLOW-UP", 40, cursor);
    cursor += 16;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.6);
    doc.setTextColor(...INK);
    const adviceLines = doc.splitTextToSize(prescription.advice, width - 80);
    doc.text(adviceLines, 40, cursor, { lineHeightFactor: 1.45 });
    cursor += adviceLines.length * 12.5 + 12;
  }

  if (prescription.followUpDate) {
    doc.setFillColor(...MINT);
    doc.roundedRect(40, cursor, 240, 26, 8, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...PINE);
    doc.text(`Follow-up review: ${formatDateLong(prescription.followUpDate)}`, 52, cursor + 17, { maxWidth: 218 });
    cursor += 44;
  }

  // Signature
  const sigY = Math.min(Math.max(cursor + 22, height - 190), height - 132);
  doc.setDrawColor(...INK);
  doc.setLineWidth(0.7);
  doc.line(width - 230, sigY, width - 40, sigY);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...INK);
  doc.text(`Dr. ${appointment.doctorName}`, width - 40, sigY + 14, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text("Digital signature — generated by CareSync", width - 40, sigY + 26, { align: "right" });

  if (appointment.consultationNotes) {
    const noteY = sigY + 48;
    if (noteY < height - 100) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(...PINE);
      doc.text("CLINICAL NOTES", 40, noteY);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.3);
      doc.setTextColor(...MUTED);
      const noteLines = doc.splitTextToSize(appointment.consultationNotes, width - 80).slice(0, 5);
      doc.text(noteLines, 40, noteY + 13, { lineHeightFactor: 1.35 });
    }
  }

  drawFooter(
    doc,
    "This digital prescription was issued after a CareSync consultation. Take medicines exactly as directed and contact the hospital emergency desk for severe symptoms. Not valid for medico-legal purposes."
  );

  doc.save(`CareSync-Prescription-${safeFilePart(appointment.bookingRef)}.pdf`);
}

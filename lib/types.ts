export type Role = "patient" | "operator" | "admin";

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "in-progress"
  | "completed"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled" | "refunded";

export interface User {
  id: string;
  _id: string;
  name: string;
  email: string;
  role: Role;
  status: "active" | "suspended";
  avatar: string;
  phone: string;
  bio: string;
  address: string;
  city: string;
  provider?: string;
  savedDoctors?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface DoctorProfile {
  _id: string;
  id?: string;
  user: string | { _id: string; name?: string; email?: string; avatar?: string; phone?: string; status?: string };
  name?: string;
  department: string;
  designation: string;
  qualifications?: string[];
  experienceYears?: number;
  consultationFee?: number;
  followUpFee?: number;
  bio?: string;
  languages?: string[];
  conditionsTreated?: string[];
  registrationNumber?: string;
  licenseDocument?: string;
  licenseIssuedBy?: string;
  clinicAffiliation?: string;
  location?: string;
  address?: string;
  room?: string;
  onlineAvailable?: boolean;
  inPersonAvailable?: boolean;
  verificationStatus: "pending" | "approved" | "rejected";
  verified?: boolean;
  verificationBadge?: boolean;
  rejectionReason?: string;
  featured?: boolean;
  isActive?: boolean;
  responseTime?: string;
  availabilityNote?: string;
  ratingAvg?: number;
  ratingCount?: number;
  createdAt?: string;
  applicant?: User | null;
}

export interface Doctor {
  _id: string;
  id: string;
  user:
    | {
        id: string;
        _id: string;
        name: string;
        email: string;
        avatar: string;
        status: string;
        phone?: string;
      }
    | string;
  name: string;
  email: string;
  avatar: string;
  department: string;
  designation: string;
  qualifications: string[];
  experienceYears: number;
  consultationFee: number;
  followUpFee: number;
  bio: string;
  languages: string[];
  conditionsTreated: string[];
  registrationNumber: string;
  licenseDocument: string;
  licenseIssuedBy?: string;
  clinicAffiliation: string;
  location: string;
  address: string;
  room: string;
  onlineAvailable: boolean;
  inPersonAvailable: boolean;
  verificationStatus: "pending" | "approved" | "rejected";
  verified: boolean;
  verificationBadge: boolean;
  rejectionReason: string;
  featured: boolean;
  isActive: boolean;
  responseTime?: string;
  availabilityNote?: string;
  ratingAvg: number;
  ratingCount: number;
  createdAt?: string;
  completedConsultations?: number;
  applicant?: User | null;
}

export interface Slot {
  _id: string;
  id: string;
  doctor: string;
  doctorProfile: string;
  doctorName: string;
  department: string;
  clinicAffiliation?: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: "In-Person" | "Online";
  status: "available" | "reserved" | "booked";
  appointment?:
    | string
    | null
    | {
        id: string;
        _id?: string;
        bookingRef: string;
        patientName: string;
        patientPhone?: string;
        status: string;
        paymentStatus?: string;
        mode?: string;
        reason?: string;
      };
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface Prescription {
  diagnosis: string;
  medications: Medication[];
  advice: string;
  followUpDate: string;
  issuedAt?: string;
}

export interface Payment {
  _id: string;
  id: string;
  appointment: string | { _id: string; date?: string; startTime?: string; endTime?: string; mode?: string; status?: string };
  bookingRef: string;
  patient: string;
  patientName: string;
  doctor: string;
  doctorName: string;
  department: string;
  amount: number;
  currency: string;
  gateway: "demo" | "sslcommerz";
  transactionId: string;
  status: PaymentStatus;
  valId?: string;
  bankTransactionId?: string;
  cardType?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt?: string;
  rawResponse?: unknown;
}

export interface Review {
  _id: string;
  id: string;
  appointment: string;
  patient: string | { _id: string; name: string; avatar?: string };
  patientName: string;
  patientAvatar?: string;
  doctorProfile: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Appointment {
  _id: string;
  id: string;
  bookingRef: string;
  patient:
    | string
    | { _id: string; id?: string; name: string; email: string; avatar?: string; phone?: string; city?: string; address?: string };
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  patientAge?: number;
  patientGender?: string;
  reason: string;
  doctor:
    | string
    | { _id: string; id?: string; name: string; email: string; avatar?: string; phone?: string };
  doctorName: string;
  doctorProfile:
    | string
    | {
        _id: string;
        designation?: string;
        department?: string;
        registrationNumber?: string;
        qualifications?: string[];
        room?: string;
        clinicAffiliation?: string;
        location?: string;
        address?: string;
        consultationFee?: number;
      };
  department: string;
  clinicAffiliation?: string;
  slot: string;
  date: string;
  startTime: string;
  endTime: string;
  mode: "In-Person" | "Online";
  fee: number;
  status: AppointmentStatus;
  paymentStatus: "unpaid" | "paid" | "refunded";
  checkedIn?: boolean;
  checkedInAt?: string;
  prescription?: Prescription | null;
  consultationNotes?: string;
  notesAttachment?: { name?: string; url?: string } | null;
  cancelledBy?: string;
  cancellationReason?: string;
  cancelledAt?: string;
  completedAt?: string;
  holdExpiresAt?: string;
  createdAt: string;
  updatedAt?: string;
  latestPayment?: Payment | null;
  patientHistory?: HistoryVisit[];
  review?: Review | null;
}

export interface HistoryVisit {
  _id: string;
  patientName: string;
  date: string;
  doctorName: string;
  department: string;
  reason: string;
  consultationNotes?: string;
  diagnosis?: string;
  prescription?: Prescription;
  notesAttachment?: { name?: string; url?: string };
  createdAt?: string;
}

export interface DepartmentInfo {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  conditions: string[];
  doctors: number;
  avgFee: number;
  avgRating: number;
  totalReviews: number;
}

export interface PartnerCenter {
  id: string;
  name: string;
  type: string;
  address: string;
  phone: string;
  hours: string;
  services: string[];
  primary: boolean;
}

export interface HospitalInfo {
  name: string;
  shortName: string;
  city: string;
  address: string;
  affiliation: string;
  hotline: string;
  emergency: string;
  email: string;
  supportEmail: string;
  mapEmbedUrl: string;
}

export interface PublicConfig {
  hospital: HospitalInfo;
  apiUrl: string;
  clientUrl: string;
  paymentGateway: "demo" | "sslcommerz";
  paymentGatewayLabel: string;
  googleOAuthEnabled: boolean;
  ai: { geminiConfigured: boolean; provider: string };
  imgbbConfigured: boolean;
}

export interface PublicStats {
  verifiedSpecialists: number;
  completedConsultations: number;
  departments: number;
  averageRating: number;
  ratingCount: number;
  satisfactionRate: number;
}

export interface ContactTicket {
  _id: string;
  id: string;
  ticketRef: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  category: string;
  message: string;
  status: "open" | "in-progress" | "resolved";
  adminReply?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface OperatorAnalytics {
  doctorId: string;
  totalAppointments: number;
  totalCompleted: number;
  totalCancelled: number;
  totalRevenue: number;
  averageRating: number;
  totalReviews: number;
  uniquePatients: number;
  upcomingCount: number;
  pendingPaymentCount: number;
  completionRate: number;
  trend: { month: string; appointments: number; completed: number; cancelled: number; revenue: number }[];
  recentAppointments: {
    id: string;
    bookingRef: string;
    patientName: string;
    date: string;
    startTime: string;
    endTime: string;
    mode: string;
    status: AppointmentStatus;
    paymentStatus: string;
    fee: number;
    department: string;
  }[];
}

export interface AdminAnalytics {
  totals: {
    totalAppointments: number;
    completed: number;
    cancelled: number;
    pending: number;
    confirmed: number;
    inProgress: number;
    paidBookings: number;
    totalRevenue: number;
    completionRate: number;
    cancellationRate: number;
  };
  users: { total: number; byRole: Record<Role, number>; suspended: number };
  doctors: {
    total: number;
    approved: number;
    pending: number;
    rejected: number;
    suspended: number;
    topSpecialties: { department: string; count: number; avgRating?: number }[];
  };
  payments: Record<string, number>;
  statusBreakdown: { status: string; count: number }[];
  reviews: { totalReviews: number; avgRating: number; satisfactionRate: number };
  monthly: { month: string; appointments: number; completed: number; revenue: number }[];
  byDepartment: { department: string; appointments: number; completed: number; revenue: number }[];
  recentAppointments: {
    id: string;
    bookingRef: string;
    patientName: string;
    doctorName: string;
    department: string;
    date: string;
    startTime: string;
    mode: string;
    status: AppointmentStatus;
    paymentStatus: string;
    fee: number;
    createdAt: string;
  }[];
  topDoctorsByRevenue: {
    doctorName: string;
    department: string;
    revenue: number;
    paidAppointments: number;
  }[];
}

export interface AiReply {
  message: string;
  recommendedDepartment: { slug: string; name: string; tagline?: string } | null;
  urgency: "emergency" | "urgent" | "routine" | "self-care" | string;
  redFlags: string[];
  suggestedDoctors: Doctor[];
  disclaimers: string[];
  source: string;
  engine: { provider: string; model: string; geminiConfigured: boolean };
}

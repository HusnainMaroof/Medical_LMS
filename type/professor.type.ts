// ============================================================
// type/professor.type.ts
// Every interface verified against actual backend JSON responses.
//
// Rules:
//   - ALL responses are wrapped: { success: boolean, data: T }
//   - BatchOverview uses Prisma _count shape (not subjectCount/enrollmentCount)
//   - RecentStudent includes enrollments[] (backend sends it)
//   - ProfessorDashboard uses batchOverview not batches
//   - BatchOverview declared ONCE (was duplicated — caused TS error)
// ============================================================

export type PaymentStatus = "paid" | "unpaid";
export type ContentType = "video" | "pdf" | "document" | "link";

// ──────────────────────────────────────────────
// Generic API wrapper
// Every backend response: { success: true, data: T }
// ──────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

// ──────────────────────────────────────────────
// Dashboard
// GET /professor/dashboard
// Verified response shape from actual API
// ──────────────────────────────────────────────
export interface DashboardStats {
  totalStudents: number;
  totalBatches: number;
  activeBatches: number;
  totalEnrollments: number;
  paidEnrollments: number;
  unpaidEnrollments: number;
}

// Nested inside recentStudents — backend sends this array
export interface RecentStudentEnrollment {
  paymentStatus: PaymentStatus;
  batch: {
    id: string;
    name: string;
  };
}

// Verified against actual recentStudents items
export interface RecentStudent {
  id: string;
  fullName: string;
  email: string;
  studentCode: string;
  status: "active" | "inactive";
  createdAt: string;
  enrollments: RecentStudentEnrollment[]; // present in actual response
}

export interface RecentEnrollment {
  id: string;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
  student: {
    id: string;
    fullName: string;
    email: string;
    studentCode: string;
  };
  batch: {
    id: string;
    name: string;
  };
}

// Prisma _count — matches batchOverview items in actual response
export interface BatchOverview {
  id: string;
  name: string;
  isActive: boolean;
  _count: {
    subjects: number;
    enrollments: number;
  };
}

// data shape inside { success, data }
export interface ProfessorDashboard {
  stats: DashboardStats;
  recentStudents: RecentStudent[];
  recentEnrollments: RecentEnrollment[];
  batchOverview: BatchOverview[]; // backend key is "batchOverview" not "batches"
}

// ──────────────────────────────────────────────
// Batches
// GET /professor/batches → { success, data: BatchListItem[] }
// Verified: data array items have _count not subjectCount/enrollmentCount
// ──────────────────────────────────────────────
export interface BatchListItem {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  _count: {
    subjects: number;
    enrollments: number;
  };
}

export type BatchList = BatchListItem[];

export interface SubjectInBatch {
  id: string;
  name: string;
  description?: string;
  order: number;
  _count?: {
    topics: number;
  };
}

export interface BatchDetail {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  subjects: SubjectInBatch[];
  enrollments: Enrollment[];
}

export interface CreateBatchInput {
  name: string;
  description?: string;
}

export interface UpdateBatchInput {
  name?: string;
  description?: string;
  isActive?: boolean;
}

// ──────────────────────────────────────────────
// Students
// ──────────────────────────────────────────────
export interface StudentEnrollmentSummary {
  paymentStatus: PaymentStatus;
  batch: {
    id: string;
    name: string;
  };
}

export interface ProfessorStudent {
  id: string;
  fullName: string;
  email: string;
  studentCode: string;
  status: "active" | "inactive";
  createdAt: string;
  enrollments: StudentEnrollmentSummary[];
}

export type ProfessorStudentList = ProfessorStudent[];

export interface CreateStudentInput {
  fullName: string;
  email: string;
  password: string;
  studentCode?: string; // auto-generated if omitted: MED-YEAR-XXXX
  batchId: string;
  paymentStatus?: PaymentStatus;
}

export interface UpdateStudentInput {
  fullName?: string;
  email?: string;
  status?: "active" | "inactive";
}

// ──────────────────────────────────────────────
// Enrollments
// ──────────────────────────────────────────────
export interface Enrollment {
  id: string;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
  student: {
    id: string;
    fullName: string;
    email: string;
    studentCode: string;
  };
  batch: {
    id: string;
    name: string;
  };
}

export type EnrollmentList = Enrollment[];

export interface UpdateEnrollmentInput {
  paymentStatus: PaymentStatus;
}

// ──────────────────────────────────────────────
// Subjects
// ──────────────────────────────────────────────
export interface LectureInTopic {
  id: string;
  title: string;
  description?: string;
  order: number;
  isFree: boolean;
  contentCount: number;
}

export interface TopicInSubject {
  id: string;
  name: string;
  description?: string;
  order: number;
  lectures: LectureInTopic[];
}

export interface SubjectDetail {
  id: string;
  name: string;
  description?: string;
  order: number;
  batch: { id: string; name: string };
  topics: TopicInSubject[];
}

export interface CreateSubjectInput {
  name: string;
  description?: string;
  order?: number;
}

export interface UpdateSubjectInput {
  name?: string;
  description?: string;
  order?: number;
}

// ──────────────────────────────────────────────
// Topics
// ──────────────────────────────────────────────
export interface TopicDetail {
  id: string;
  name: string;
  description?: string;
  order: number;
  subject: {
    id: string;
    name: string;
    batch: { id: string; name: string };
  };
  lectures: LectureInTopic[];
}

export interface CreateTopicInput {
  name: string;
  description?: string;
  order?: number;
}

export interface UpdateTopicInput {
  name?: string;
  description?: string;
  order?: number;
}

// ──────────────────────────────────────────────
// Lectures
// ──────────────────────────────────────────────
export interface LectureContent {
  id: string;
  type: ContentType;
  url: string;
  label?: string;
  order: number;
}

export interface LectureBreadcrumb {
  batch: { id: string; name: string };
  subject: { id: string; name: string };
  topic: { id: string; name: string };
}

export interface LectureDetail {
  id: string;
  title: string;
  description?: string;
  order: number;
  isFree: boolean;
  breadcrumb: LectureBreadcrumb;
  contents: LectureContent[];
}

export interface CreateLectureInput {
  title: string;
  description?: string;
  order?: number;
  isFree?: boolean;
}

export interface UpdateLectureInput {
  title?: string;
  description?: string;
  order?: number;
  isFree?: boolean;
}

// ──────────────────────────────────────────────
// Lecture Content
// ──────────────────────────────────────────────
export interface CreateLectureContentInput {
  type: ContentType;
  url: string;
  label?: string;
  order?: number;
}

export interface UpdateLectureContentInput {
  type?: ContentType;
  url?: string;
  label?: string;
  order?: number;
}

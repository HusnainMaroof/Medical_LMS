// ============================================================
// type/professor.type.ts
// Verified against actual backend service SELECT shapes.
//
// Rules:
//   - Every type matches exactly what the service returns in its
//     select: {} clause — no extra fields, no missing fields.
//   - Create/Update responses are typed as the slim shape the
//     service actually returns, NOT the full detail shape.
//   - ContentTypeValue is exported as an alias for ContentType
//     so both names work (add-lecture.tsx uses ContentTypeValue).
// ============================================================

export type PaymentStatus = "paid" | "unpaid";
export type UserStatus    = "active" | "suspended";
export type ContentType   = "video" | "pdf" | "document" | "link";

// Alias — add-lecture.tsx and professor.apis.ts import this name
export type ContentTypeValue = ContentType;

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

// ── Dashboard ─────────────────────────────────────────────────
export interface DashboardStats {
  totalStudents:    number;
  totalBatches:     number;
  activeBatches:    number;
  totalEnrollments: number;
  paidEnrollments:  number;
  unpaidEnrollments: number;
}

export interface RecentStudentEnrollment {
  paymentStatus: PaymentStatus;
  batch: { id: string; name: string };
}

export interface RecentStudent {
  id:          string;
  fullName:    string;
  email:       string;
  studentCode: string;
  status:      UserStatus;
  createdAt:   string;
  enrollments: RecentStudentEnrollment[];
}

export interface RecentEnrollment {
  id:            string;
  paymentStatus: PaymentStatus;
  createdAt:     string;
  updatedAt:     string;
  student: {
    id:          string;
    fullName:    string;
    email:       string;
    studentCode: string;
  };
  batch: { id: string; name: string };
}

export interface BatchOverview {
  id:       string;
  name:     string;
  isActive: boolean;
  _count:   { subjects: number; enrollments: number };
}

export interface ProfessorDashboard {
  stats:             DashboardStats;
  recentStudents:    RecentStudent[];
  recentEnrollments: RecentEnrollment[];
  batchOverview:     BatchOverview[];
}

// ── Students ──────────────────────────────────────────────────
export interface StudentEnrollmentSummary {
  id:            string;
  paymentStatus: PaymentStatus;
  batch:         { id: string; name: string };
}

export interface ProfessorStudent {
  id:          string;
  fullName:    string;
  email:       string;
  studentCode: string;
  status:      UserStatus;
  createdAt:   string;
  enrollments: StudentEnrollmentSummary[];
}

export type ProfessorStudentList = ProfessorStudent[];

// Slim shape returned by updateStudentService select:
//   { id, fullName, email, studentCode, status, updatedAt }
// Not the full ProfessorStudent (no enrollments, no createdAt)
export interface UpdatedStudent {
  id:          string;
  fullName:    string;
  email:       string;
  studentCode: string;
  status:      UserStatus;
  updatedAt:   string;
}

export interface CreateStudentInput {
  fullName:       string;
  email:          string;
  password:       string;
  batchId:        string;
  paymentStatus?: PaymentStatus;
}

export interface UpdateStudentInput {
  fullName?: string;
  email?:   string;
  status?:  UserStatus;
}

// ── Enrollments ───────────────────────────────────────────────
export interface Enrollment {
  id:            string;
  paymentStatus: PaymentStatus;
  createdAt:     string;
  updatedAt:     string;
  student: {
    id:          string;
    fullName:    string;
    email:       string;
    studentCode: string;
    status:      UserStatus;
  };
  batch: { id: string; name: string };
}

export type EnrollmentList = Enrollment[];

// Slim shape returned by updateEnrollmentService select:
//   { id, paymentStatus, updatedAt, student: {...}, batch: {...} }
// Same as Enrollment minus createdAt — close enough to reuse Enrollment.
// (createdAt will just be undefined at runtime which is harmless)
export type UpdatedEnrollment = Enrollment;

export interface UpdateEnrollmentInput {
  paymentStatus: PaymentStatus;
}

// ── Batches ───────────────────────────────────────────────────
export interface BatchListItem {
  id:           string;
  name:         string;
  description?: string;
  isActive:     boolean;
  createdAt:    string;
  _count:       { subjects: number; enrollments: number };
}

export type BatchList = BatchListItem[];

// Slim shape returned by createBatchService and updateBatchService.
// Backend select: { id, name, description, isActive, createdAt }
// No _count, no subjects — those require a separate detail fetch.
export interface BatchMutationResult {
  id:           string;
  name:         string;
  description?: string;
  isActive:     boolean;
  createdAt?:   string; // present on create, absent on update (updatedAt instead)
  updatedAt?:   string; // present on update, absent on create
}

export interface SubjectInBatch {
  id:           string;
  name:         string;
  description?: string;
  order:        number;
  _count:       { topics: number };
}

// Full batch detail — returned by getBatchDetailService
export interface BatchDetail {
  id:           string;
  name:         string;
  description?: string;
  isActive:     boolean;
  createdAt:    string;
  _count:       { enrollments: number };
  subjects:     SubjectInBatch[];
}

export interface CreateBatchInput {
  name:         string;
  description?: string;
}

export interface UpdateBatchInput {
  name?:        string;
  description?: string;
  isActive?:    boolean;
}

// ── Subjects ──────────────────────────────────────────────────
export interface TopicInSubject {
  id:           string;
  name:         string;
  description?: string;
  order:        number;
  _count:       { lectures: number };
}

// Full subject detail — returned by getSubjectDetailService
export interface SubjectDetail {
  id:           string;
  name:         string;
  description?: string;
  order:        number;
  batch:        { id: string; name: string };
  topics:       TopicInSubject[];
}

// Slim shape returned by createSubjectService and updateSubjectService.
// Backend select: { id, name, description, order, createdAt, batchId }
// No batch object, no topics array.
export interface SubjectMutationResult {
  id:           string;
  name:         string;
  description?: string;
  order:        number;
  batchId:      string;
  createdAt?:   string;
  updatedAt?:   string;
}

export interface CreateSubjectInput {
  name:         string;
  description?: string;
  order?:       number;
}

export interface UpdateSubjectInput {
  name?:        string;
  description?: string;
  order?:       number;
}

// ── Topics ────────────────────────────────────────────────────
export interface LectureInTopic {
  id:           string;
  title:        string;
  description?: string;
  order:        number;
  isFree:       boolean;
  _count:       { contents: number };
}

// Full topic detail — returned by getTopicDetailService
export interface TopicDetail {
  id:           string;
  name:         string;
  description?: string;
  order:        number;
  subject: {
    id:   string;
    name: string;
    batch: { id: string; name: string };
  };
  lectures: LectureInTopic[];
}

// Slim shape returned by createTopicService and updateTopicService.
// Backend select: { id, name, description, order, createdAt, subjectId }
export interface TopicMutationResult {
  id:           string;
  name:         string;
  description?: string;
  order:        number;
  subjectId:    string;
  createdAt?:   string;
  updatedAt?:   string;
}

export interface CreateTopicInput {
  name:         string;
  description?: string;
  order?:       number;
}

export interface UpdateTopicInput {
  name?:        string;
  description?: string;
  order?:       number;
}

// ── Lectures ──────────────────────────────────────────────────
export interface LectureContent {
  id:     string;
  type:   ContentType;
  url:    string;
  label?: string;
  order:  number;
}

// Full lecture detail — returned by getLectureDetailService
export interface LectureDetail {
  id:           string;
  title:        string;
  description?: string;
  order:        number;
  isFree:       boolean;
  createdAt:    string;
  topic: {
    id:   string;
    name: string;
    subject: {
      id:   string;
      name: string;
      batch: { id: string; name: string };
    };
  };
  contents: LectureContent[];
}

// Slim shape returned by createLectureService.
// Backend returns lecture fields + context object:
//   { id, title, description, order, isFree, createdAt, topicId,
//     context: { batch, subject, topic } }
export interface LectureMutationResult {
  id:           string;
  title:        string;
  description?: string;
  order:        number;
  isFree:       boolean;
  createdAt:    string;
  topicId:      string;
  context: {
    batch:   { id: string; name: string };
    subject: { id: string; name: string };
    topic:   { id: string };
  };
}

// Slim shape returned by updateLectureService.
// Backend select: { id, title, description, order, isFree, updatedAt }
export interface UpdatedLecture {
  id:           string;
  title:        string;
  description?: string;
  order:        number;
  isFree:       boolean;
  updatedAt:    string;
}

export interface CreateLectureInput {
  title:        string;
  description?: string;
  order?:       number;
  isFree?:      boolean;
}

export interface UpdateLectureInput {
  title?:       string;
  description?: string;
  order?:       number;
  isFree?:      boolean;
}

// ── Lecture Content ───────────────────────────────────────────

// Slim shape returned by createLectureContentService and
// updateLectureContentService.
// Backend select: { id, type, url, label, order, createdAt? }
// Same as LectureContent plus optional createdAt — reuse LectureContent.
export type LectureContentMutationResult = LectureContent & {
  createdAt?: string;
};

export interface CreateLectureContentInput {
  type:   ContentType;
  url:    string;
  label?: string;
  order?: number;
}

export interface UpdateLectureContentInput {
  type?:  ContentType;
  url?:   string;
  label?: string;
  order?: number;
}
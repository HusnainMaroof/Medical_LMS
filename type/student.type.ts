// ============================================================
// type/student.type.ts
// ============================================================

export type ContentType   = "video" | "pdf" | "document" | "link";
export type PaymentStatus = "paid" | "unpaid";
export type UserStatus    = "active" | "suspended";

// ── ADD THIS — matches backend ChangePasswordInput exactly ────
export interface ChangePasswordInput {
  currentPassword: string;
  newPassword:     string;
}

// ──────────────────────────────────────────────────────────────────
// GET /api/student/dashboard
// ──────────────────────────────────────────────────────────────────
export interface StudentProfile {
  id:          string;
  fullName:    string;
  email:       string;
  studentCode: string;
  status:      UserStatus;
  memberSince: string;
}

export interface EnrollmentSummary {
  enrollmentId:  string;
  paymentStatus: PaymentStatus;
  enrolledAt:    string;
  batch: {
    id:            string;
    name:          string;
    description:   string | null;
    isActive:      boolean;
    totalSubjects: number;
  };
}

export interface StudentDashboard {
  profile:     StudentProfile;
  enrollments: EnrollmentSummary[];
}

export interface StudentDashboardResponse {
  success: boolean;
  data:    StudentDashboard;
}

// ──────────────────────────────────────────────────────────────────
// GET /api/student/batches
// ──────────────────────────────────────────────────────────────────
export interface SubjectSummary {
  id:          string;
  name:        string;
  description: string | null;
  order:       number;
  _count:      { topics: number };
}

export interface BatchWithSubjects {
  enrollmentId:  string;
  paymentStatus: PaymentStatus;
  enrolledAt:    string;
  id:            string;
  name:          string;
  description:   string | null;
  isActive:      boolean;
  subjects:      SubjectSummary[];
}

export interface StudentBatchListData {
  message?: string;
  batches:  BatchWithSubjects[];
}

export interface StudentBatchListResponse {
  success: boolean;
  data:    StudentBatchListData;
}

// ──────────────────────────────────────────────────────────────────
// GET /api/student/batches/:batchId
// ──────────────────────────────────────────────────────────────────
export interface TopicSummary {
  id:          string;
  name:        string;
  description: string | null;
  order:       number;
  _count:      { lectures: number };
}

export interface SubjectWithTopics {
  id:          string;
  name:        string;
  description: string | null;
  order:       number;
  topics:      TopicSummary[];
}

export interface BatchDetail {
  enrollmentId:  string;
  paymentStatus: PaymentStatus;
  id:            string;
  name:          string;
  description:   string | null;
  isActive:      boolean;
  subjects:      SubjectWithTopics[];
}

export interface StudentBatchDetailResponse {
  success: boolean;
  data:    BatchDetail;
}

// ──────────────────────────────────────────────────────────────────
// GET /api/student/topics/:topicId
// ──────────────────────────────────────────────────────────────────
export interface LectureSummary {
  id:          string;
  title:       string;
  description: string | null;
  order:       number;
  isFree:      boolean;
  _count:      { contents: number };
}

export interface TopicDetail {
  id:          string;
  name:        string;
  description: string | null;
  order:       number;
  subject: {
    id:   string;
    name: string;
    batch: {
      id:   string;
      name: string;
    };
  };
  lectures: LectureSummary[];
}

export interface StudentTopicDetailResponse {
  success: boolean;
  data:    TopicDetail;
}

// ──────────────────────────────────────────────────────────────────
// GET /api/student/lectures/:lectureId
// ──────────────────────────────────────────────────────────────────
export interface LectureContent {
  id:    string;
  type:  ContentType;
  url:   string;
  label: string | null;
  order: number;
}

export interface LectureDetail {
  id:          string;
  title:       string;
  description: string | null;
  order:       number;
  isFree:      boolean;
  createdAt:   string;
  topic: {
    id:   string;
    name: string;
    subject: {
      id:   string;
      name: string;
      batch: {
        id:   string;
        name: string;
      };
    };
  };
  contents: LectureContent[];
}

export interface StudentLectureDetailResponse {
  success: boolean;
  data:    LectureDetail;
}

// ──────────────────────────────────────────────────────────────────
// GET /api/student/profile
// ──────────────────────────────────────────────────────────────────
export interface StudentProfileFull {
  id:          string;
  fullName:    string;
  email:       string;
  studentCode: string;
  status:      UserStatus;
  createdAt:   string;
  enrollments: {
    id:            string;
    paymentStatus: PaymentStatus;
    batch: {
      id:   string;
      name: string;
    };
  }[];
}

export interface StudentProfileResponse {
  success: boolean;
  data:    StudentProfileFull;
}

// ──────────────────────────────────────────────────────────────────
// Backward compat aliases
// ──────────────────────────────────────────────────────────────────
export type StudentBatchList     = StudentBatchListData;
export type StudentBatchDetail   = BatchDetail;
export type StudentTopicDetail   = TopicDetail;
export type StudentLectureDetail = LectureDetail;
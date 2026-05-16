// ============================================================
// type/student.type.ts
// All student API response shapes — matches backend exactly
// ============================================================

import type { PaymentStatus, UserStatus } from "./auth.type";

export type ContentType = "video" | "pdf" | "document" | "link";

// ──────────────────────────────────────────────
// Shared building blocks
// ──────────────────────────────────────────────
export interface LectureContentItem {
  id: string;
  type: ContentType;
  url: string;
  label: string | null;
  order: number;
}

export interface LectureSummary {
  id: string;
  title: string;
  description: string | null;
  order: number;
  isFree: boolean;
}

export interface TopicSummary {
  id: string;
  name: string;
  description: string | null;
  order: number;
  lectureCount: number;
}

export interface SubjectSummary {
  id: string;
  name: string;
  description: string | null;
  order: number;
  topicCount: number;
}

// ──────────────────────────────────────────────
// GET /api/student/dashboard
// ──────────────────────────────────────────────
export interface StudentDashboard {
  student: {
    id: string;
    fullName: string;
    email: string;
    studentCode: string;
    status: UserStatus;
  };
  enrollment: {
    id: string;
    paymentStatus: PaymentStatus;
    createdAt: string;
    batch: {
      id: string;
      name: string;
      description: string | null;
      isActive: boolean;
      subjectCount: number;
    };
  } | null;
}

// ──────────────────────────────────────────────
// GET /api/student/batches
// ──────────────────────────────────────────────
export interface StudentBatchListItem {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  paymentStatus: PaymentStatus;
  subjectCount: number;
  enrolledAt: string;
}

export interface StudentBatchList {
  batches: StudentBatchListItem[];
}

// ──────────────────────────────────────────────
// GET /api/student/batches/:batchId
// ──────────────────────────────────────────────
export interface StudentBatchDetail {
  batch: {
    id: string;
    name: string;
    description: string | null;
    isActive: boolean;
    subjects: Array<
      SubjectSummary & {
        topics: TopicSummary[];
      }
    >;
  };
  enrollment: {
    paymentStatus: PaymentStatus;
  };
}

// ──────────────────────────────────────────────
// GET /api/student/topics/:topicId
// ──────────────────────────────────────────────
export interface StudentTopicDetail {
  topic: {
    id: string;
    name: string;
    description: string | null;
    order: number;
    subject: {
      id: string;
      name: string;
      batch: {
        id: string;
        name: string;
      };
    };
    lectures: LectureSummary[];
  };
}

// ──────────────────────────────────────────────
// GET /api/student/lectures/:lectureId
// ──────────────────────────────────────────────
export interface StudentLectureDetail {
  lecture: {
    id: string;
    title: string;
    description: string | null;
    order: number;
    isFree: boolean;
    topic: {
      id: string;
      name: string;
      subject: {
        id: string;
        name: string;
      };
    };
    contents: LectureContentItem[];
  };
}

// ──────────────────────────────────────────────
// GET /api/student/profile
// ──────────────────────────────────────────────
export interface StudentProfile {
  id: string;
  fullName: string;
  email: string;
  studentCode: string;
  status: UserStatus;
  createdAt: string;
  professor: {
    id: string;
    fullName: string;
    email: string;
  };
}
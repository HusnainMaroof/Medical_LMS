/**
 * data/studentData.ts
 * Lives at project root /data/ — NEVER inside /app/
 *
 * One real video for development:
 * URL: https://res.cloudinary.com/dwtskde96/video/upload/v1777289101/IRONMAN___A_Story_That_Can_Be_Yours_dwj27b.mp4
 * Duration: 3:14 (194s)  |  Size: 28.83 MB  |  1280×720
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Lecture {
  id: string;
  classId: string;
  title: string;
  duration: string; // "mm:ss"
  durationSeconds: number;
  order: number;
  videoUrl: string;
  description: string;
  uploadedAt: string; // ISO date string
  fileSizeMB: number; // used for storage calculations
  instructor: string;
}

export interface CourseClass {
  id: string;
  subjectId: string;
  title: string;
  description: string;
  totalLectures: number;
  instructor: string;
  thumbnailColor: string; // tailwind bg color for placeholder
  accent: string; // hex accent for this class card
  level: "Beginner" | "Intermediate" | "Advanced";
  tags: string[];
}

export interface Subject {
  id: string;
  title: string;
  icon: string; // lucide icon name
  color: string; // hex
}

// ─── The one real video URL ───────────────────────────────────────────────────

export const REAL_VIDEO_URL =
  "https://res.cloudinary.com/dwtskde96/video/upload/v1777289101/IRONMAN___A_Story_That_Can_Be_Yours_dwj27b.mp4";

// ─── Subjects ─────────────────────────────────────────────────────────────────

export const SUBJECTS: Subject[] = [
  { id: "sub-anatomy", title: "Anatomy", icon: "Microscope", color: "#6366F1" },
  { id: "sub-physio", title: "Physiology", icon: "Activity", color: "#10B981" },
  { id: "sub-pharma", title: "Pharmacology", icon: "Pill", color: "#F59E0B" },
  {
    id: "sub-pathology",
    title: "Pathology",
    icon: "FlaskConical",
    color: "#EF4444",
  },
  {
    id: "sub-surgery",
    title: "Surgery",
    icon: "Stethoscope",
    color: "#8B5CF6",
  },
];

export const SUBJECT_MAP: Record<string, Subject> = Object.fromEntries(
  SUBJECTS.map((s) => [s.id, s]),
);

// ─── Classes (subjects → classes) ────────────────────────────────────────────

export const CLASSES: CourseClass[] = [
  // Anatomy
  {
    id: "cls-anatomy-1",
    subjectId: "sub-anatomy",
    title: "Upper Limb Anatomy",
    description:
      "Detailed study of muscles, nerves, and vasculature of the upper extremity.",
    totalLectures: 3,
    instructor: "Dr. Sarah Ahmed",
    thumbnailColor: "bg-indigo-500",
    accent: "#6366F1",
    level: "Intermediate",
    tags: ["Muscles", "Nerves", "Joints"],
  },
  {
    id: "cls-anatomy-2",
    subjectId: "sub-anatomy",
    title: "Head & Neck Anatomy",
    description:
      "Cranial nerves, neck triangles, and deep structures of the head.",
    totalLectures: 3,
    instructor: "Dr. Sarah Ahmed",
    thumbnailColor: "bg-violet-500",
    accent: "#7C3AED",
    level: "Advanced",
    tags: ["Cranial Nerves", "Triangles"],
  },
  // Physiology
  {
    id: "cls-physio-1",
    subjectId: "sub-physio",
    title: "Cardiac Physiology",
    description: "Action potentials, cardiac cycle, and haemodynamics.",
    totalLectures: 3,
    instructor: "Dr. Ali Hassan",
    thumbnailColor: "bg-emerald-500",
    accent: "#10B981",
    level: "Intermediate",
    tags: ["Heart", "ECG", "Haemodynamics"],
  },
  {
    id: "cls-physio-2",
    subjectId: "sub-physio",
    title: "Renal Physiology",
    description: "GFR, tubular reabsorption, and acid-base balance.",
    totalLectures: 2,
    instructor: "Dr. Ali Hassan",
    thumbnailColor: "bg-teal-500",
    accent: "#14B8A6",
    level: "Advanced",
    tags: ["Kidney", "GFR", "Acid-Base"],
  },
  // Pharmacology
  {
    id: "cls-pharma-1",
    subjectId: "sub-pharma",
    title: "Autonomic Pharmacology",
    description:
      "Adrenergic and cholinergic drugs, receptors, and clinical use.",
    totalLectures: 3,
    instructor: "Dr. Fatima Khan",
    thumbnailColor: "bg-amber-500",
    accent: "#F59E0B",
    level: "Intermediate",
    tags: ["Adrenergic", "Cholinergic"],
  },
  // Pathology
  {
    id: "cls-patho-1",
    subjectId: "sub-pathology",
    title: "Cell Injury & Death",
    description: "Necrosis, apoptosis, and cellular adaptations.",
    totalLectures: 2,
    instructor: "Dr. Usman Raza",
    thumbnailColor: "bg-red-500",
    accent: "#EF4444",
    level: "Beginner",
    tags: ["Necrosis", "Apoptosis"],
  },
  // Surgery
  {
    id: "cls-surgery-1",
    subjectId: "sub-surgery",
    title: "Surgical Anatomy",
    description: "Applied anatomy for common surgical procedures.",
    totalLectures: 3,
    instructor: "Dr. Imran Sheikh",
    thumbnailColor: "bg-purple-500",
    accent: "#8B5CF6",
    level: "Advanced",
    tags: ["Procedures", "Applied"],
  },
];

export const CLASS_MAP: Record<string, CourseClass> = Object.fromEntries(
  CLASSES.map((c) => [c.id, c]),
);

// ─── Lectures — ALL use the one real video ────────────────────────────────────
// Every lecture has the same video so you can test playback in dev.
// In production replace videoUrl per lecture.

export const LECTURES: Lecture[] = [
  // Upper Limb
  {
    id: "lec-ul-1",
    classId: "cls-anatomy-1",
    order: 1,
    title: "Brachial Plexus Overview",
    duration: "3:14",
    durationSeconds: 194,
    videoUrl: REAL_VIDEO_URL,
    fileSizeMB: 28.83,
    instructor: "Dr. Sarah Ahmed",
    description:
      "Formation, roots, trunks, divisions, cords and terminal branches of the brachial plexus.",
    uploadedAt: "2025-03-10T09:00:00Z",
  },
  {
    id: "lec-ul-2",
    classId: "cls-anatomy-1",
    order: 2,
    title: "Rotator Cuff Muscles",
    duration: "3:14",
    durationSeconds: 194,
    videoUrl: REAL_VIDEO_URL,
    fileSizeMB: 28.83,
    instructor: "Dr. Sarah Ahmed",
    description:
      "SITS muscles — origin, insertion, action and clinical significance.",
    uploadedAt: "2025-03-12T09:00:00Z",
  },
  {
    id: "lec-ul-3",
    classId: "cls-anatomy-1",
    order: 3,
    title: "Cubital Fossa & Elbow Joint",
    duration: "3:14",
    durationSeconds: 194,
    videoUrl: REAL_VIDEO_URL,
    fileSizeMB: 28.83,
    instructor: "Dr. Sarah Ahmed",
    description:
      "Boundaries, contents and clinical relevance of the cubital fossa.",
    uploadedAt: "2025-03-14T09:00:00Z",
  },
  // Head & Neck
  {
    id: "lec-hn-1",
    classId: "cls-anatomy-2",
    order: 1,
    title: "Cranial Nerve VII — Facial Nerve",
    duration: "3:14",
    durationSeconds: 194,
    videoUrl: REAL_VIDEO_URL,
    fileSizeMB: 28.83,
    instructor: "Dr. Sarah Ahmed",
    description: "Course, branches, and lesion patterns of the facial nerve.",
    uploadedAt: "2025-03-18T09:00:00Z",
  },
  {
    id: "lec-hn-2",
    classId: "cls-anatomy-2",
    order: 2,
    title: "Triangles of the Neck",
    duration: "3:14",
    durationSeconds: 194,
    videoUrl: REAL_VIDEO_URL,
    fileSizeMB: 28.83,
    instructor: "Dr. Sarah Ahmed",
    description: "Anterior and posterior triangles — boundaries and contents.",
    uploadedAt: "2025-03-20T09:00:00Z",
  },
  {
    id: "lec-hn-3",
    classId: "cls-anatomy-2",
    order: 3,
    title: "Parotid Gland & Region",
    duration: "3:14",
    durationSeconds: 194,
    videoUrl: REAL_VIDEO_URL,
    fileSizeMB: 28.83,
    instructor: "Dr. Sarah Ahmed",
    description:
      "Parotid gland anatomy and the structures within the parotid region.",
    uploadedAt: "2025-03-22T09:00:00Z",
  },
  // Cardiac Physiology
  {
    id: "lec-cp-1",
    classId: "cls-physio-1",
    order: 1,
    title: "Cardiac Action Potential",
    duration: "3:14",
    durationSeconds: 194,
    videoUrl: REAL_VIDEO_URL,
    fileSizeMB: 28.83,
    instructor: "Dr. Ali Hassan",
    description: "Phases of ventricular and nodal action potentials.",
    uploadedAt: "2025-03-25T09:00:00Z",
  },
  {
    id: "lec-cp-2",
    classId: "cls-physio-1",
    order: 2,
    title: "The Cardiac Cycle",
    duration: "3:14",
    durationSeconds: 194,
    videoUrl: REAL_VIDEO_URL,
    fileSizeMB: 28.83,
    instructor: "Dr. Ali Hassan",
    description: "Systole, diastole, pressure-volume loops.",
    uploadedAt: "2025-03-27T09:00:00Z",
  },
  {
    id: "lec-cp-3",
    classId: "cls-physio-1",
    order: 3,
    title: "Starling's Law & Cardiac Output",
    duration: "3:14",
    durationSeconds: 194,
    videoUrl: REAL_VIDEO_URL,
    fileSizeMB: 28.83,
    instructor: "Dr. Ali Hassan",
    description: "Frank-Starling mechanism and determinants of cardiac output.",
    uploadedAt: "2025-03-29T09:00:00Z",
  },
  // Renal
  {
    id: "lec-rn-1",
    classId: "cls-physio-2",
    order: 1,
    title: "Glomerular Filtration Rate",
    duration: "3:14",
    durationSeconds: 194,
    videoUrl: REAL_VIDEO_URL,
    fileSizeMB: 28.83,
    instructor: "Dr. Ali Hassan",
    description: "Determinants of GFR and measurement techniques.",
    uploadedAt: "2025-04-01T09:00:00Z",
  },
  {
    id: "lec-rn-2",
    classId: "cls-physio-2",
    order: 2,
    title: "Tubular Reabsorption",
    duration: "3:14",
    durationSeconds: 194,
    videoUrl: REAL_VIDEO_URL,
    fileSizeMB: 28.83,
    instructor: "Dr. Ali Hassan",
    description: "Proximal, loop, and distal tubule reabsorption mechanisms.",
    uploadedAt: "2025-04-03T09:00:00Z",
  },
  // Autonomic Pharma
  {
    id: "lec-ap-1",
    classId: "cls-pharma-1",
    order: 1,
    title: "Adrenergic Receptors",
    duration: "3:14",
    durationSeconds: 194,
    videoUrl: REAL_VIDEO_URL,
    fileSizeMB: 28.83,
    instructor: "Dr. Fatima Khan",
    description:
      "Alpha and beta receptor subtypes, signalling, and clinical pharmacology.",
    uploadedAt: "2025-04-06T09:00:00Z",
  },
  {
    id: "lec-ap-2",
    classId: "cls-pharma-1",
    order: 2,
    title: "Beta Blockers",
    duration: "3:14",
    durationSeconds: 194,
    videoUrl: REAL_VIDEO_URL,
    fileSizeMB: 28.83,
    instructor: "Dr. Fatima Khan",
    description: "Mechanism, selectivity, indications and contraindications.",
    uploadedAt: "2025-04-08T09:00:00Z",
  },
  {
    id: "lec-ap-3",
    classId: "cls-pharma-1",
    order: 3,
    title: "Cholinergic Drugs",
    duration: "3:14",
    durationSeconds: 194,
    videoUrl: REAL_VIDEO_URL,
    fileSizeMB: 28.83,
    instructor: "Dr. Fatima Khan",
    description:
      "Direct and indirect-acting cholinomimetics, atropine, and reversal agents.",
    uploadedAt: "2025-04-10T09:00:00Z",
  },
  // Pathology
  {
    id: "lec-pi-1",
    classId: "cls-patho-1",
    order: 1,
    title: "Cell Injury — Causes & Mechanisms",
    duration: "3:14",
    durationSeconds: 194,
    videoUrl: REAL_VIDEO_URL,
    fileSizeMB: 28.83,
    instructor: "Dr. Usman Raza",
    description: "Reversible and irreversible injury, hypoxia, free radicals.",
    uploadedAt: "2025-04-13T09:00:00Z",
  },
  {
    id: "lec-pi-2",
    classId: "cls-patho-1",
    order: 2,
    title: "Apoptosis vs Necrosis",
    duration: "3:14",
    durationSeconds: 194,
    videoUrl: REAL_VIDEO_URL,
    fileSizeMB: 28.83,
    instructor: "Dr. Usman Raza",
    description:
      "Morphology, mechanisms and significance of each cell death type.",
    uploadedAt: "2025-04-15T09:00:00Z",
  },
  // Surgical Anatomy
  {
    id: "lec-sa-1",
    classId: "cls-surgery-1",
    order: 1,
    title: "Inguinal Canal & Hernias",
    duration: "3:14",
    durationSeconds: 194,
    videoUrl: REAL_VIDEO_URL,
    fileSizeMB: 28.83,
    instructor: "Dr. Imran Sheikh",
    description: "Walls, rings, contents and hernia types.",
    uploadedAt: "2025-04-18T09:00:00Z",
  },
  {
    id: "lec-sa-2",
    classId: "cls-surgery-1",
    order: 2,
    title: "Thyroid Surgery Anatomy",
    duration: "3:14",
    durationSeconds: 194,
    videoUrl: REAL_VIDEO_URL,
    fileSizeMB: 28.83,
    instructor: "Dr. Imran Sheikh",
    description:
      "Relations, blood supply, and nerves at risk during thyroidectomy.",
    uploadedAt: "2025-04-20T09:00:00Z",
  },
  {
    id: "lec-sa-3",
    classId: "cls-surgery-1",
    order: 3,
    title: "Appendix & Appendicectomy",
    duration: "3:14",
    durationSeconds: 194,
    videoUrl: REAL_VIDEO_URL,
    fileSizeMB: 28.83,
    instructor: "Dr. Imran Sheikh",
    description:
      "Position, blood supply, McBurney's point, and surgical approach.",
    uploadedAt: "2025-04-22T09:00:00Z",
  },
];

export const LECTURE_MAP: Record<string, Lecture> = Object.fromEntries(
  LECTURES.map((l) => [l.id, l]),
);

/** All lectures for a given class, sorted by order */
export function getLecturesForClass(classId: string): Lecture[] {
  return LECTURES.filter((l) => l.classId === classId).sort(
    (a, b) => a.order - b.order,
  );
}

/** All classes for a given subject */
export function getClassesForSubject(subjectId: string): CourseClass[] {
  return CLASSES.filter((c) => c.subjectId === subjectId);
}

// ─── Storage helpers ──────────────────────────────────────────────────────────

export const DEVICE_STORAGE_TOTAL_MB = 512;

export function formatFileSize(mb: number): string {
  if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`;
  return `${mb.toFixed(0)} MB`;
}

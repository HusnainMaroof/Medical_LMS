/**
 * data/studentData.ts
 * Single source of truth for all student-side mock data.
 * All IDs are strings — params from Expo Router are always strings.
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export type EnrolledClass = {
  id: string;
  title: string;
  professor: string;
  subject: string;
  totalLectures: number;
  completedLectures: number;
  lastOpened?: string; // ISO date string
  coverColor: string; // hex — used as gradient base
  tag: string; // e.g. "Anatomy", "Pharmacology"
};

export type Lecture = {
  id: string;
  classId: string;
  title: string;
  duration: string; // e.g. "24:10"
  order: number;
  videoUrl: string;
  description: string;
  isCompleted: boolean;
  uploadedAt: string; // ISO date string
};

export type ClassDetail = {
  id: string;
  title: string;
  professor: string;
  subject: string;
  description: string;
  totalLectures: number;
  completedLectures: number;
  coverColor: string;
  tag: string;
  students: number;
  rating: number;
  lastUpdated: string;
};

export type StudentProfile = {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  enrolledYear: number;
  program: string;
  streak: number; // study streak in days
  totalHours: number; // total hours studied
  completedLectures: number;
  totalLectures: number;
};

// ─── Student Profile ──────────────────────────────────────────────────────────

export const STUDENT_PROFILE: StudentProfile = {
  id: "stu-001",
  name: "Ahmed Hassan",
  email: "ahmed.hassan@meduni.edu",
  enrolledYear: 2022,
  program: "MBBS Year 3",
  streak: 14,
  totalHours: 128,
  completedLectures: 47,
  totalLectures: 112,
};

// ─── Enrolled Classes ─────────────────────────────────────────────────────────

export const ENROLLED_CLASSES: EnrolledClass[] = [
  {
    id: "cls-001",
    title: "Human Anatomy",
    professor: "Dr. Sarah Mitchell",
    subject: "Anatomy",
    totalLectures: 24,
    completedLectures: 18,
    lastOpened: "2024-01-15T10:30:00Z",
    coverColor: "#22C55E",
    tag: "Core",
  },
  {
    id: "cls-002",
    title: "Pharmacology Fundamentals",
    professor: "Dr. James Okafor",
    subject: "Pharmacology",
    totalLectures: 20,
    completedLectures: 8,
    lastOpened: "2024-01-14T14:00:00Z",
    coverColor: "#3B82F6",
    tag: "Core",
  },
  {
    id: "cls-003",
    title: "Pathology & Disease",
    professor: "Dr. Priya Sharma",
    subject: "Pathology",
    totalLectures: 18,
    completedLectures: 3,
    lastOpened: "2024-01-12T09:00:00Z",
    coverColor: "#F59E0B",
    tag: "Year 3",
  },
  {
    id: "cls-004",
    title: "Clinical Biochemistry",
    professor: "Dr. Mark Chen",
    subject: "Biochemistry",
    totalLectures: 16,
    completedLectures: 16,
    lastOpened: "2024-01-10T08:00:00Z",
    coverColor: "#8B5CF6",
    tag: "Completed",
  },
  {
    id: "cls-005",
    title: "Medical Microbiology",
    professor: "Dr. Fatima Al-Rashid",
    subject: "Microbiology",
    totalLectures: 22,
    completedLectures: 0,
    lastOpened: undefined,
    coverColor: "#EF4444",
    tag: "New",
  },
];

// ─── Class Detail Map (keyed by classId) ─────────────────────────────────────

export const CLASS_DETAIL_MAP: Record<string, ClassDetail> = {
  "cls-001": {
    id: "cls-001",
    title: "Human Anatomy",
    professor: "Dr. Sarah Mitchell",
    subject: "Anatomy",
    description:
      "A comprehensive study of the human body structure, covering all major organ systems. This course forms the foundation of medical education, combining detailed dissection knowledge with clinical relevance.",
    totalLectures: 24,
    completedLectures: 18,
    coverColor: "#22C55E",
    tag: "Core",
    students: 142,
    rating: 4.8,
    lastUpdated: "2024-01-10T00:00:00Z",
  },
  "cls-002": {
    id: "cls-002",
    title: "Pharmacology Fundamentals",
    professor: "Dr. James Okafor",
    subject: "Pharmacology",
    description:
      "Covers drug mechanisms, pharmacokinetics, pharmacodynamics, and clinical applications. Students will understand how drugs interact with biological systems and how to apply this in clinical practice.",
    totalLectures: 20,
    completedLectures: 8,
    coverColor: "#3B82F6",
    tag: "Core",
    students: 138,
    rating: 4.6,
    lastUpdated: "2024-01-12T00:00:00Z",
  },
  "cls-003": {
    id: "cls-003",
    title: "Pathology & Disease",
    professor: "Dr. Priya Sharma",
    subject: "Pathology",
    description:
      "Study of disease processes, cellular changes, and mechanisms of organ dysfunction. Covers both general pathology principles and systemic pathology with histological correlations.",
    totalLectures: 18,
    completedLectures: 3,
    coverColor: "#F59E0B",
    tag: "Year 3",
    students: 98,
    rating: 4.7,
    lastUpdated: "2024-01-08T00:00:00Z",
  },
  "cls-004": {
    id: "cls-004",
    title: "Clinical Biochemistry",
    professor: "Dr. Mark Chen",
    subject: "Biochemistry",
    description:
      "Advanced biochemistry with clinical applications. Topics include metabolic pathways, enzyme kinetics, molecular diagnostics, and interpretation of biochemical investigations.",
    totalLectures: 16,
    completedLectures: 16,
    coverColor: "#8B5CF6",
    tag: "Completed",
    students: 115,
    rating: 4.9,
    lastUpdated: "2023-12-20T00:00:00Z",
  },
  "cls-005": {
    id: "cls-005",
    title: "Medical Microbiology",
    professor: "Dr. Fatima Al-Rashid",
    subject: "Microbiology",
    description:
      "Comprehensive study of pathogenic microorganisms including bacteria, viruses, fungi, and parasites. Covers infection mechanisms, host defence, antimicrobial therapy, and laboratory diagnostics.",
    totalLectures: 22,
    completedLectures: 0,
    coverColor: "#EF4444",
    tag: "New",
    students: 126,
    rating: 4.5,
    lastUpdated: "2024-01-14T00:00:00Z",
  },
};

// ─── Lectures By Class ────────────────────────────────────────────────────────

export const LECTURES_BY_CLASS: Record<string, Lecture[]> = {
  "cls-001": [
    {
      id: "lec-001-01",
      classId: "cls-001",
      title: "Introduction to Gross Anatomy",
      duration: "28:45",
      order: 1,
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      description:
        "Overview of anatomical terminology, body planes, and regions. Introduction to dissection methodology.",
      isCompleted: true,
      uploadedAt: "2023-09-01T00:00:00Z",
    },
    {
      id: "lec-001-02",
      classId: "cls-001",
      title: "The Skeletal System",
      duration: "34:12",
      order: 2,
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      description:
        "Bones of the axial and appendicular skeleton. Bone markings, joints, and their clinical significance.",
      isCompleted: true,
      uploadedAt: "2023-09-04T00:00:00Z",
    },
    {
      id: "lec-001-03",
      classId: "cls-001",
      title: "Muscular System — Upper Limb",
      duration: "41:08",
      order: 3,
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      description:
        "Origin, insertion, action, and innervation of all major upper limb muscles.",
      isCompleted: true,
      uploadedAt: "2023-09-08T00:00:00Z",
    },
    {
      id: "lec-001-04",
      classId: "cls-001",
      title: "Muscular System — Lower Limb",
      duration: "38:55",
      order: 4,
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      description:
        "Gluteal, thigh, leg, and foot musculature with clinical correlations.",
      isCompleted: true,
      uploadedAt: "2023-09-11T00:00:00Z",
    },
    {
      id: "lec-001-05",
      classId: "cls-001",
      title: "Cardiovascular Anatomy",
      duration: "45:20",
      order: 5,
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      description:
        "Heart chambers, valves, great vessels, coronary circulation, and pericardium.",
      isCompleted: false,
      uploadedAt: "2023-09-15T00:00:00Z",
    },
    {
      id: "lec-001-06",
      classId: "cls-001",
      title: "Respiratory System Anatomy",
      duration: "32:10",
      order: 6,
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      description:
        "Airway anatomy, lung segments, pleura, and mediastinal structures.",
      isCompleted: false,
      uploadedAt: "2023-09-18T00:00:00Z",
    },
  ],
  "cls-002": [
    {
      id: "lec-002-01",
      classId: "cls-002",
      title: "Pharmacokinetics — Absorption & Distribution",
      duration: "36:00",
      order: 1,
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      description:
        "ADME principles: drug absorption routes, bioavailability, volume of distribution.",
      isCompleted: true,
      uploadedAt: "2023-09-02T00:00:00Z",
    },
    {
      id: "lec-002-02",
      classId: "cls-002",
      title: "Pharmacokinetics — Metabolism & Excretion",
      duration: "29:45",
      order: 2,
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      description:
        "Hepatic first-pass effect, CYP450 system, renal and biliary excretion.",
      isCompleted: true,
      uploadedAt: "2023-09-05T00:00:00Z",
    },
    {
      id: "lec-002-03",
      classId: "cls-002",
      title: "Receptor Pharmacology",
      duration: "44:30",
      order: 3,
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      description:
        "Drug-receptor interactions, agonists, antagonists, dose-response curves.",
      isCompleted: false,
      uploadedAt: "2023-09-09T00:00:00Z",
    },
  ],
  "cls-003": [
    {
      id: "lec-003-01",
      classId: "cls-003",
      title: "Cell Injury and Death",
      duration: "40:15",
      order: 1,
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      description:
        "Mechanisms of cell injury: hypoxia, ischemia, free radicals. Necrosis vs apoptosis.",
      isCompleted: true,
      uploadedAt: "2023-09-03T00:00:00Z",
    },
    {
      id: "lec-003-02",
      classId: "cls-003",
      title: "Inflammation — Acute",
      duration: "38:22",
      order: 2,
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      description:
        "Vascular and cellular events of acute inflammation, chemical mediators, outcomes.",
      isCompleted: false,
      uploadedAt: "2023-09-07T00:00:00Z",
    },
  ],
  "cls-004": [
    {
      id: "lec-004-01",
      classId: "cls-004",
      title: "Carbohydrate Metabolism",
      duration: "52:10",
      order: 1,
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      description:
        "Glycolysis, TCA cycle, glycogen metabolism, gluconeogenesis and their regulation.",
      isCompleted: true,
      uploadedAt: "2023-09-01T00:00:00Z",
    },
  ],
  "cls-005": [
    {
      id: "lec-005-01",
      classId: "cls-005",
      title: "Introduction to Microbiology",
      duration: "25:40",
      order: 1,
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      description:
        "Classification of microorganisms, basic microbial structure and function.",
      isCompleted: false,
      uploadedAt: "2024-01-14T00:00:00Z",
    },
  ],
};

// ─── Flat Lecture Map for O(1) lookup by lectureId ────────────────────────────

export const LECTURE_MAP: Record<string, Lecture> = Object.values(
  LECTURES_BY_CLASS,
)
  .flat()
  .reduce<Record<string, Lecture>>((acc, lec) => {
    acc[lec.id] = lec;
    return acc;
  }, {});

// ─── Recent Lectures (last opened, across all classes) ────────────────────────
// Derived — take first incomplete lecture from each class the student has opened

export const RECENT_LECTURES: (Lecture & {
  className: string;
  classColor: string;
})[] = [
  {
    ...LECTURES_BY_CLASS["cls-001"][4], // lec-001-05: Cardiovascular Anatomy
    className: "Human Anatomy",
    classColor: "#22C55E",
  },
  {
    ...LECTURES_BY_CLASS["cls-002"][2], // lec-002-03: Receptor Pharmacology
    className: "Pharmacology Fundamentals",
    classColor: "#3B82F6",
  },
  {
    ...LECTURES_BY_CLASS["cls-003"][1], // lec-003-02: Inflammation
    className: "Pathology & Disease",
    classColor: "#F59E0B",
  },
];

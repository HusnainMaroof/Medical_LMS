export interface Lecture {
  id: string;
  title: string;
  duration: string;
  videoUrl: string;
  thumbnail: string;
}
import { UserRole } from "@/context/AppContext";

export interface Course {
  id: string;
  title: string;
  professor: string;
  image: string;
  lectureCount: number;
  lectures: Lecture[];
}

export const COURSES: Course[] = [
  {
    id: '1',
    title: 'Advanced Anatomy',
    professor: 'Dr. Jalal',
    image: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?q=80&w=300&h=200&auto=format&fit=crop',
    lectureCount: 12,
    lectures: [
      { id: 'l1', title: 'Introduction to Skeletal System', duration: '15:30', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', thumbnail: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8' },
      { id: 'l2', title: 'The Muscular Structure', duration: '22:10', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', thumbnail: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8' },
    ]
  },
  {
    id: '2',
    title: 'Pharmacology 101',
    professor: 'Dr. Ahmed',
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=300&h=200&auto=format&fit=crop',
    lectureCount: 8,
    lectures: [
      { id: 'l3', title: 'Drug Interactions', duration: '18:45', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', thumbnail: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae' },
    ]
  }
];

export const STATS = {
  totalStudents: 1240,
  activeNow: 45,
  totalCourses: 12,
  revenue: '$4,500'
};




export interface MockUser {
  email: string;
  password: string;
  role: UserRole;
  name: string;
  id: string;
}

export const MOCK_USERS: MockUser[] = [
  {
    id: "STU-001",
    email: "student@medlearn.com",
    password: "student123",
    role: "student",
    name: "Ali Hassan",
  },
  {
    id: "STU-002",
    email: "sara@medlearn.com",
    password: "sara123",
    role: "student",
    name: "Sara Khan",
  },
  {
    id: "PRO-001",
    email: "doctor@medlearn.com",
    password: "doctor123",
    role: "professor",
    name: "Dr. Jalal Ahmed",
  },
  {
    id: "PRO-002",
    email: "prof@medlearn.com",
    password: "prof123",
    role: "professor",
    name: "Dr. Ayesha Malik",
  },
];
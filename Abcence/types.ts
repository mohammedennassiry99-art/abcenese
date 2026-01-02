
export enum UserRole {
  PROFESSOR = 'PROFESSOR',
  STUDENT = 'STUDENT',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  group?: string;
}

export interface Course {
  id: string;
  name: string;
}

export interface Room {
  id: string;
  name: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  timestamp: string;
  status: 'PRESENT' | 'ABSENT';
}

export interface SessionConfig {
  professorId: string;
  courseId: string;
  roomId: string;
  groupId: string;
  startTime: string;
}

export interface DynamicQRContent {
  professorId: string;
  roomId: string;
  courseId: string;
  timestamp: number;
  token: string;
}


import { AttendanceRecord, SessionConfig } from '../types';

// Mock DB
const mockRecords: AttendanceRecord[] = [];

export const attendanceService = {
  markAttendance: async (studentId: string, studentName: string, courseId: string): Promise<boolean> => {
    // Check if already present
    const exists = mockRecords.some(r => r.studentId === studentId && r.courseId === courseId);
    if (exists) return false;

    mockRecords.push({
      id: Math.random().toString(36).substr(2, 9),
      studentId,
      studentName,
      courseId,
      timestamp: new Date().toISOString(),
      status: 'PRESENT'
    });
    return true;
  },

  getRecords: (courseId?: string): AttendanceRecord[] => {
    if (courseId) return mockRecords.filter(r => r.courseId === courseId);
    return mockRecords;
  },

  exportCSV: (records: AttendanceRecord[]) => {
    const headers = ['ID', 'Student Name', 'Course', 'Timestamp', 'Status'];
    const csvContent = [
      headers.join(','),
      ...records.map(r => `${r.studentId},${r.studentName},${r.courseId},${r.timestamp},${r.status}`)
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `attendance_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  }
};

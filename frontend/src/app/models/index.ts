// User model
export interface User {
  id: number;
  email: string;
  full_name: string;
  role: 'ADMIN' | 'TEACHER' | 'STUDENT';
  created_at?: string;
  updated_at?: string;
}

export interface UserCreate {
  email: string;
  password: string;
  full_name: string;
  role: 'ADMIN' | 'TEACHER' | 'STUDENT';
}

// Auth models
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: User;
}

export interface TokenRefreshResponse {
  access: string;
}

// Subject model
export interface Subject {
  id: number;
  name: string;
}

// Session model
export interface ClassSession {
  id: number;
  class_name: string;
  subject: number;
  subject_info?: Subject;
  teacher: number;
  teacher_info?: User;
  day_of_week: 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT' | 'SUN';
  day_display?: string;
  start_time: string;
  end_time: string;
  room: string;
  session_type: 'LECTURE' | 'PRACTICE';
  type_display?: string;
  students: number[];
  students_info?: User[];
  created_at?: string;
  updated_at?: string;
}

export interface SessionCreate {
  class_name: string;
  subject: number;
  teacher: number;
  day_of_week: string;
  start_time: string;
  end_time: string;
  room: string;
  session_type: 'LECTURE' | 'PRACTICE';
  students?: number[];
}

// News model
export interface NewsPost {
  id: number;
  title: string;
  content: string;
  author: number;
  author_info?: User;
  related_session?: number;
  related_session_info?: ClassSession;
  created_at: string;
}

export interface NewsCreate {
  title: string;
  content: string;
  related_session?: number;
}

// Change Request model
export interface ChangeRequest {
  id: number;
  teacher: number;
  teacher_info?: User;
  session: number;
  session_info?: ClassSession;
  request_text: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  status_display?: string;
  admin_comment: string;
  created_at: string;
  updated_at: string;
}

export interface ChangeRequestCreate {
  session: number;
  request_text: string;
}

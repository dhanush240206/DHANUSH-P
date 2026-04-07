
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Intern' | 'Mentor';
  rollNo?: string;
  university?: string;
  mentor?: string;
  bio?: string;
  joinedDate: string;
  lastActive?: string;
  reminderTime?: string; // e.g. "18:00"
  remindersEnabled?: boolean;
  githubToken?: string;
  githubUsername?: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  time: string;
  type: 'info' | 'success' | 'ai';
  read: boolean;
}

export interface ProofOfWork {
  id: string;
  type: 'github' | 'figma' | 'video' | 'link';
  url: string;
  title: string;
  createdAt: string;
  status?: 'pending' | 'approved' | 'rejected';
  feedback?: string;
}

export interface GithubCommit {
  sha: string;
  message: string;
  date: string;
  url: string;
  repository: string;
}

export interface LogEntry {
  id: string;
  internId: string;
  internName: string;
  rollNo?: string;
  date: string;
  createdAt: string;
  tasks: string;
  learning: string;
  challenges: string;
  workingHours: number;
  projectProgress?: number; // 0 to 100
  projectDetails?: string;
  professionalVersion?: string;
  status: 'draft' | 'submitted';
  tags: string[];
  isApproved?: boolean;
  mentorSignature?: string; // Data URL for the signature image
  mentorComment?: string;
  approvedAt?: string;
  proofOfWork?: ProofOfWork[];
  linkedCommits?: GithubCommit[];
}

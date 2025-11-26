export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'eingang' | 'todo' | 'delegieren';
  dueDate?: string; // ISO date string
  duration?: number; // in minutes
  delegateTo?: string;
  createdAt: number;
}

export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description: string;
  columnId: string;
  order: number;
  createdAt: number;
  priority?: Priority;
}

export interface Column {
  id: string;
  title: string;
  order: number;
}

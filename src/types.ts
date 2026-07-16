export interface Reminder {
  id: string;
  title: string;
  message?: string;
  time: string;
  createdAt: Date;
  isActive: number;
}

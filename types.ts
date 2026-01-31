
export enum UserRole {
  ADMIN = 'ADMIN',
  TALENT = 'TALENT',
  CLIENT = 'CLIENT'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  company?: string;
  joinDate?: string; // Date the user joined KAZOKKU
}

export enum WorksheetStatus {
  DRAFT = 'DRAFT',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  HOLD = 'HOLD'
}

export enum PaymentStatus {
  PAID = 'PAID',
  UNPAID = 'UNPAID',
  OVERDUE = 'OVERDUE'
}

export interface WorksheetEntry {
  id: string;
  date: string;
  hours: number;
  taskDescription: string;
  status: WorksheetStatus;
  talentId: string;
  talentName: string;
  contractId: string;
  submittedAt: string;
  clientComment?: string;
  isSickLeave?: boolean;
  isPaidLeave?: boolean;
  isUnpaidLeave?: boolean;
  isOvertime?: boolean;
  approvedBy?: string;
  approvedAt?: string;
}

export interface ClientMaster {
  id: string;
  name: string;
  formalName: string;
  zipCode: string;
  address: string;
  taxAddress: string;
  npwp: string;
  email: string;
  billingEmails: string[]; // Additional billing emails
  phone: string;
  picName: string;
  picDepartment: string;
  picPosition: string;
  vatCategory: string; // "11% VAT" or "Non-VAT"
  pph23Category: string; // "2% Pph23" etc.
  billingCutOffDate: 'End of month' | '21st of month';
  top: number; // Term of Payment in days
  currency: 'IDR' | 'USD' | 'JPY';
  bankAccount: string;
  status: 'ACTIVE' | 'INACTIVE' | 'PERMANENT';
}

export interface Contract {
  id: string;
  talentId: string;
  talentName: string;
  clientId: string;
  clientName: string;
  positionName: string;
  startDate: string;
  endDate: string;
  monthlyRate: number;
  currency: string;
  status: 'ACTIVE' | 'EXPIRED' | 'PENDING' | 'TERMINATED';
  location: 'On-site' | 'Remote';
  billable: boolean;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  content: string;
  timestamp: string;
  role: UserRole;
}

export interface Notification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  isRead: boolean;
  link?: string;
}

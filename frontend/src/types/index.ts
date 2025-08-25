export interface Member {
  id: number;
  email: string;
  name: string;
  memberCode: string;
  phone: string;
  address: string;
  joinDate: string;
  status: MemberStatus;
  role: Role;
  currentLoanCount: number;
}

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  publisher: string;
  publishDate: string;
  totalCopies: number;
  availableCopies: number;
  description: string;
  imageUrl: string;
  available: boolean;
  categoryId: number;
  categoryName: string;
}

export interface Category {
  id: number;
  name: string;
  description: string;
  bookCount: number;
}

export interface Loan {
  id: number;
  memberId: number;
  memberName: string;
  memberCode: string;
  bookId: number;
  bookTitle: string;
  bookAuthor: string;
  loanDate: string;
  dueDate: string;
  returnDate: string | null;
  status: LoanStatus;
}

export enum MemberStatus {
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  INACTIVE = 'INACTIVE'
}

export enum Role {
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER'
}

export enum LoanStatus {
  BORROWED = 'BORROWED',
  RETURNED = 'RETURNED',
  OVERDUE = 'OVERDUE'
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  phone: string;
  address: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message: string;
}
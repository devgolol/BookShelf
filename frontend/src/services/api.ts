import axios from 'axios';
import type { Book, Member, Category, Loan, LoginRequest, RegisterRequest } from '../types/index';

const API_BASE_URL = 'http://localhost:49213/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authAPI = {
  login: (credentials: LoginRequest) =>
    api.post('/auth/login', credentials),
  
  logout: () =>
    api.post('/auth/logout'),
    
  googleLogin: () =>
    window.location.href = `${API_BASE_URL}/auth/google`,
    
  getCurrentUser: () =>
    api.get('/auth/user'),
};

export const bookAPI = {
  getAllBooks: () =>
    api.get<Book[]>('/books'),
  
  getAvailableBooks: () =>
    api.get<Book[]>('/books/available'),
  
  getBookById: (id: number) =>
    api.get<Book>(`/books/${id}`),
  
  getBooksByCategory: (categoryId: number) =>
    api.get<Book[]>(`/books/category/${categoryId}`),
  
  searchBooks: (keyword: string) =>
    api.get<Book[]>(`/books/search?keyword=${encodeURIComponent(keyword)}`),
  
  getBookByIsbn: (isbn: string) =>
    api.get<Book>(`/books/isbn/${isbn}`),
  
  createBook: (book: Omit<Book, 'id'>) =>
    api.post<Book>('/books', book),
  
  updateBook: (id: number, book: Partial<Book>) =>
    api.put<Book>(`/books/${id}`, book),
  
  deleteBook: (id: number) =>
    api.delete(`/books/${id}`),
};

export const memberAPI = {
  getAllMembers: () =>
    api.get<Member[]>('/members'),
  
  getMemberById: (id: number) =>
    api.get<Member>(`/members/${id}`),
  
  getMemberByCode: (memberCode: string) =>
    api.get<Member>(`/members/code/${memberCode}`),
  
  getMemberByEmail: (email: string) =>
    api.get<Member>(`/members/email/${email}`),
  
  createMember: (member: RegisterRequest) =>
    api.post<Member>('/members', member),
  
  updateMember: (id: number, member: Partial<Member>) =>
    api.put<Member>(`/members/${id}`, member),
  
  deleteMember: (id: number) =>
    api.delete(`/members/${id}`),
  
  suspendMember: (id: number) =>
    api.patch(`/members/${id}/suspend`),
  
  activateMember: (id: number) =>
    api.patch(`/members/${id}/activate`),
};

export const categoryAPI = {
  getAllCategories: () =>
    api.get<Category[]>('/categories'),
  
  getCategoryById: (id: number) =>
    api.get<Category>(`/categories/${id}`),
  
  createCategory: (category: Omit<Category, 'id' | 'bookCount'>) =>
    api.post<Category>('/categories', category),
  
  updateCategory: (id: number, category: Partial<Category>) =>
    api.put<Category>(`/categories/${id}`, category),
  
  deleteCategory: (id: number) =>
    api.delete(`/categories/${id}`),
};

export const loanAPI = {
  getAllLoans: () =>
    api.get<Loan[]>('/loans'),
  
  getActiveLoansByMember: (memberId: number) =>
    api.get<Loan[]>(`/loans/member/${memberId}/active`),
  
  getLoansByMember: (memberId: number) =>
    api.get<Loan[]>(`/loans/member/${memberId}`),
  
  getOverdueLoans: () =>
    api.get<Loan[]>('/loans/overdue'),
  
  borrowBook: (bookId: number, memberId: number) =>
    api.post<Loan>('/loans/borrow', { bookId, memberId }),
  
  returnBook: (loanId: number) =>
    api.patch<Loan>(`/loans/${loanId}/return`),
  
  renewLoan: (loanId: number) =>
    api.patch<Loan>(`/loans/${loanId}/renew`),
};

export default api;
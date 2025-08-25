import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navigation from './components/Navigation';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import BookList from './pages/BookList';
import BookDetail from './pages/BookDetail';
import MyLoans from './pages/MyLoans';
import Profile from './pages/Profile';
import BookForm from './pages/admin/BookForm';
import BookManagement from './pages/admin/BookManagement';
import MemberManagement from './pages/admin/MemberManagement';
import CategoryManagement from './pages/admin/CategoryManagement';
import LoanManagement from './pages/admin/LoanManagement';
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App" style={{ minHeight: '100vh', width: '100%' }}>
          <Navigation />
          <Routes>
            {/* 공통 페이지 */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/books" element={<BookList />} />
            <Route path="/books/:id" element={<BookDetail />} />
            
            {/* 사용자 페이지 */}
            <Route path="/my-loans" element={<MyLoans />} />
            <Route path="/profile" element={<Profile />} />
            
            {/* 관리자 페이지 */}
            <Route path="/admin/books" element={<BookManagement />} />
            <Route path="/admin/books/add" element={<BookForm />} />
            <Route path="/admin/books/:id/edit" element={<BookForm />} />
            <Route path="/admin/members" element={<MemberManagement />} />
            <Route path="/admin/categories" element={<CategoryManagement />} />
            <Route path="/admin/loans" element={<LoanManagement />} />
            
            {/* 대출 관리 (일반 사용자도 접근 가능) */}
            <Route path="/loans" element={<LoanManagement />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

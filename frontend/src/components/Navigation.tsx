import React from 'react';
import { Navbar, Nav, Container, NavDropdown } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Role } from '../types';

const Navigation: React.FC = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <Navbar bg="primary" variant="dark" expand="lg">
      <Container>
        <Navbar.Brand as={Link} to="/">도서관리 시스템</Navbar.Brand>
        
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/books">도서 목록</Nav.Link>
            
            {user && (
              <>
                <Nav.Link as={Link} to="/loans">대출 관리</Nav.Link>
                
                {user.role === Role.ADMIN && (
                  <NavDropdown title="관리자" id="admin-dropdown">
                    <NavDropdown.Item as={Link} to="/admin/books">도서 관리</NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/admin/members">회원 관리</NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/admin/categories">카테고리 관리</NavDropdown.Item>
                    <NavDropdown.Divider />
                    <NavDropdown.Item as={Link} to="/admin/loans">전체 대출 현황</NavDropdown.Item>
                  </NavDropdown>
                )}
              </>
            )}
          </Nav>
          
          <Nav>
            {user ? (
              <NavDropdown title={`${user.name}님`} id="user-dropdown">
                <NavDropdown.Item as={Link} to="/profile">프로필</NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/my-loans">내 대출 목록</NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={handleLogout}>
                  로그아웃
                </NavDropdown.Item>
              </NavDropdown>
            ) : (
              <>
                <Nav.Link as={Link} to="/login">로그인</Nav.Link>
                <Nav.Link as={Link} to="/register">회원가입</Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Navigation;
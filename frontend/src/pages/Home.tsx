import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { bookAPI, loanAPI } from '../services/api';
import type { Book, Loan } from '../types';

const Home: React.FC = () => {
  const { user } = useAuth();
  const [recentBooks, setRecentBooks] = useState<Book[]>([]);
  const [myLoans, setMyLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHomeData();
  }, [user]);

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      
      // 최신 도서 목록 가져오기
      try {
        const booksResponse = await bookAPI.getAllBooks();
        setRecentBooks(booksResponse.data.slice(0, 6));
      } catch (error) {
        console.error('도서 목록 로드 실패:', error);
        setRecentBooks([]);
      }

      // 로그인한 사용자의 대출 목록 가져오기
      if (user) {
        try {
          const loansResponse = await loanAPI.getActiveLoansByMember(user.id);
          setMyLoans(loansResponse.data);
        } catch (error) {
          console.error('대출 목록 로드 실패:', error);
          setMyLoans([]);
        }
      }
    } catch (error) {
      console.error('데이터 로드 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container fluid className="py-4 px-4">
        <div className="text-center">
          <h3>로딩 중...</h3>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4 px-4">
      {/* 환영 메시지 - 개선된 히어로 섹션 */}
      <div className="text-center mb-5 py-5 bg-primary text-white rounded-3">
        <h1 className="display-3 fw-bold mb-4">도서관리 시스템</h1>
        {user ? (
          <div>
            <p className="lead fs-4 mb-3">안녕하세요, <span className="fw-bold">{user.name}</span>님!</p>
            <p className="fs-5">오늘도 좋은 독서 시간이 되길 바랍니다.</p>
          </div>
        ) : (
          <div>
            <p className="lead fs-4 mb-3">스마트한 도서 관리의 시작</p>
            <p className="fs-5">도서관의 모든 서비스를 이용하려면 로그인해주세요.</p>
          </div>
        )}
      </div>

      {/* 사용자별 대시보드 - 개선된 카드 */}
      {user && (
        <Row className="mb-5 g-4">
          <Col lg={4} md={6}>
            <Card className="text-center border-0 shadow-sm h-100" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
              <Card.Body className="text-white p-4">
                <div className="fs-1 mb-3 fw-bold">BOOKS</div>
                <Card.Title className="fs-5 text-white">현재 대출 중인 도서</Card.Title>
                <h2 className="display-4 fw-bold mb-3">{myLoans.length}권</h2>
                <Link to="/my-loans">
                  <Button variant="light" size="lg" className="px-4">자세히 보기</Button>
                </Link>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={4} md={6}>
            <Card className="text-center border-0 shadow-sm h-100" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
              <Card.Body className="text-white p-4">
                <div className="fs-1 mb-3 fw-bold">{user.role === 'ADMIN' ? 'ADMIN' : 'USER'}</div>
                <Card.Title className="fs-5 text-white">회원 등급</Card.Title>
                <h2 className="display-6 fw-bold mb-3">{user.role === 'ADMIN' ? '관리자' : '일반 회원'}</h2>
                <Link to="/profile">
                  <Button variant="light" size="lg" className="px-4">프로필 보기</Button>
                </Link>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={4} md={6}>
            <Card className="text-center border-0 shadow-sm h-100" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
              <Card.Body className="text-white p-4">
                <div className="fs-1 mb-3 fw-bold">MEMBER</div>
                <Card.Title className="fs-5 text-white">가입일</Card.Title>
                <h2 className="fs-4 fw-bold mb-2">{new Date(user.joinDate).toLocaleDateString()}</h2>
                <small className="text-white-50">회원 코드: {user.memberCode}</small>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* 연체 알림 */}
      {user && myLoans.some(loan => new Date(loan.dueDate) < new Date() && loan.status === 'BORROWED') && (
        <Alert variant="warning" className="mb-4">
          <Alert.Heading>연체된 도서가 있습니다!</Alert.Heading>
          <p>
            연체된 도서를 확인하고 반납해주세요. 
            <Link to="/my-loans" className="alert-link ms-1">내 대출 목록 보기</Link>
          </p>
        </Alert>
      )}

      {/* 빠른 액션 - 개선된 버튼 그리드 */}
      <div className="mb-5">
        <h3 className="text-center mb-4 fw-bold">빠른 메뉴</h3>
        <Row className="g-3">
          <Col lg={3} md={6}>
            <Link to="/books" className="text-decoration-none">
              <Card className="text-center border-0 shadow-sm h-100 hover-card">
                <Card.Body className="p-4">
                  <div className="fs-1 mb-3 fw-bold text-primary">SEARCH</div>
                  <h5 className="mb-0">도서 검색</h5>
                </Card.Body>
              </Card>
            </Link>
          </Col>
          {user ? (
            <>
              <Col lg={3} md={6}>
                <Link to="/my-loans" className="text-decoration-none">
                  <Card className="text-center border-0 shadow-sm h-100 hover-card">
                    <Card.Body className="p-4">
                      <div className="fs-1 mb-3 fw-bold text-success">LOANS</div>
                      <h5 className="mb-0">내 대출 목록</h5>
                    </Card.Body>
                  </Card>
                </Link>
              </Col>
              {user.role === 'ADMIN' && (
                <>
                  <Col lg={3} md={6}>
                    <Link to="/admin/books" className="text-decoration-none">
                      <Card className="text-center border-0 shadow-sm h-100 hover-card">
                        <Card.Body className="p-4">
                          <div className="fs-1 mb-3 fw-bold text-warning">MANAGE</div>
                          <h5 className="mb-0">도서 관리</h5>
                        </Card.Body>
                      </Card>
                    </Link>
                  </Col>
                  <Col lg={3} md={6}>
                    <Link to="/admin/members" className="text-decoration-none">
                      <Card className="text-center border-0 shadow-sm h-100 hover-card">
                        <Card.Body className="p-4">
                          <div className="fs-1 mb-3 fw-bold text-info">USERS</div>
                          <h5 className="mb-0">회원 관리</h5>
                        </Card.Body>
                      </Card>
                    </Link>
                  </Col>
                </>
              )}
            </>
          ) : (
            <>
              <Col lg={3} md={6}>
                <Link to="/login" className="text-decoration-none">
                  <Card className="text-center border-0 shadow-sm h-100 hover-card">
                    <Card.Body className="p-4">
                      <div className="fs-1 mb-3 fw-bold text-primary">LOGIN</div>
                      <h5 className="mb-0">로그인</h5>
                    </Card.Body>
                  </Card>
                </Link>
              </Col>
              <Col lg={3} md={6}>
                <Link to="/register" className="text-decoration-none">
                  <Card className="text-center border-0 shadow-sm h-100 hover-card">
                    <Card.Body className="p-4">
                      <div className="fs-1 mb-3 fw-bold text-success">REGISTER</div>
                      <h5 className="mb-0">회원가입</h5>
                    </Card.Body>
                  </Card>
                </Link>
              </Col>
            </>
          )}
        </Row>
      </div>

      {/* 최신 도서 */}
      <div>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3>최신 도서</h3>
          <Link to="/books">
            <Button variant="outline-primary">전체 보기</Button>
          </Link>
        </div>
        
        <Row>
          {recentBooks.map(book => (
            <Col key={book.id} md={6} lg={4} className="mb-4">
              <Card className="h-100">
                {book.imageUrl && (
                  <Card.Img 
                    variant="top" 
                    src={book.imageUrl} 
                    style={{ height: '150px', objectFit: 'cover' }}
                  />
                )}
                <Card.Body>
                  <Card.Title className="text-truncate">{book.title}</Card.Title>
                  <Card.Subtitle className="mb-2 text-muted">{book.author}</Card.Subtitle>
                  <Card.Text className="text-truncate">
                    {book.description}
                  </Card.Text>
                  <div className="d-flex justify-content-between align-items-center">
                    <small className={`badge ${book.availableCopies > 0 ? 'bg-success' : 'bg-danger'}`}>
                      {book.availableCopies > 0 ? '대출 가능' : '대출 중'}
                    </small>
                    <Link to={`/books/${book.id}`}>
                      <Button variant="primary" size="sm">상세보기</Button>
                    </Link>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        {recentBooks.length === 0 && !loading && (
          <div className="text-center py-4">
            <p className="text-muted">등록된 도서가 없습니다.</p>
          </div>
        )}
      </div>
    </Container>
  );
};

export default Home;
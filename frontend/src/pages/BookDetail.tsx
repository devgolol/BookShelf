import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Badge, Alert, Spinner, Modal } from 'react-bootstrap';
import { bookAPI, loanAPI } from '../services/api';
import type { Book } from '../types';
import { useAuth } from '../context/AuthContext';

const BookDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [borrowing, setBorrowing] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  useEffect(() => {
    if (id) {
      fetchBookDetail();
    }
  }, [id]);

  const fetchBookDetail = async () => {
    try {
      setLoading(true);
      const response = await bookAPI.getBookById(Number(id));
      setBook(response.data);
    } catch (err) {
      setError('도서 정보를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleBorrow = async () => {
    if (!book || !user) return;

    try {
      setBorrowing(true);
      await loanAPI.borrowBook(book.id, user.id);
      setShowConfirmModal(false);
      
      // 도서 정보 새로고침
      await fetchBookDetail();
      
      alert('대출이 완료되었습니다!');
    } catch (err: any) {
      alert(err.response?.data?.message || '대출 중 오류가 발생했습니다.');
    } finally {
      setBorrowing(false);
    }
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  if (error || !book) {
    return (
      <Container className="py-4">
        <Alert variant="danger">
          {error || '도서를 찾을 수 없습니다.'}
        </Alert>
        <Button variant="secondary" onClick={() => navigate('/books')}>
          도서 목록으로 돌아가기
        </Button>
      </Container>
    );
  }

  return (
    <>
      <Container className="py-4">
        <Row>
          <Col md={4}>
            <Card>
              {book.imageUrl ? (
                <Card.Img 
                  variant="top" 
                  src={book.imageUrl} 
                  style={{ height: '400px', objectFit: 'cover' }}
                />
              ) : (
                <div 
                  className="d-flex align-items-center justify-content-center bg-light"
                  style={{ height: '400px' }}
                >
                  <span className="text-muted">이미지 없음</span>
                </div>
              )}
            </Card>
          </Col>
          
          <Col md={8}>
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <h2>{book.title}</h2>
                <h5 className="text-muted">{book.author}</h5>
              </div>
              {user?.role === 'ADMIN' && (
                <div>
                  <Link to={`/admin/books/${book.id}/edit`}>
                    <Button variant="outline-primary" className="me-2">수정</Button>
                  </Link>
                </div>
              )}
            </div>

            <div className="mb-3">
              <Badge bg="secondary" className="me-2">{book.categoryName}</Badge>
              <Badge bg={book.availableCopies > 0 ? 'success' : 'danger'}>
                {book.availableCopies > 0 ? '대출 가능' : '대출 불가'}
              </Badge>
            </div>

            <Card className="mb-3">
              <Card.Body>
                <Row>
                  <Col sm={6}>
                    <p><strong>ISBN:</strong> {book.isbn}</p>
                    <p><strong>출판사:</strong> {book.publisher}</p>
                    <p><strong>출판일:</strong> {new Date(book.publishDate).toLocaleDateString()}</p>
                  </Col>
                  <Col sm={6}>
                    <p><strong>전체 권수:</strong> {book.totalCopies}권</p>
                    <p><strong>대출 가능:</strong> {book.availableCopies}권</p>
                    <p><strong>대출 중:</strong> {book.totalCopies - book.availableCopies}권</p>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            {book.description && (
              <Card className="mb-3">
                <Card.Header>
                  <h6 className="mb-0">도서 소개</h6>
                </Card.Header>
                <Card.Body>
                  <p className="mb-0">{book.description}</p>
                </Card.Body>
              </Card>
            )}

            <div className="d-flex gap-2">
              {user ? (
                <>
                  {book.availableCopies > 0 && user.role !== 'ADMIN' ? (
                    <Button 
                      variant="success" 
                      onClick={() => setShowConfirmModal(true)}
                      disabled={borrowing}
                    >
                      {borrowing ? '대출 중...' : '대출하기'}
                    </Button>
                  ) : user.role !== 'ADMIN' ? (
                    <Button variant="secondary" disabled>
                      대출 불가
                    </Button>
                  ) : null}
                </>
              ) : (
                <Alert variant="info" className="w-100">
                  대출하려면 <Link to="/login">로그인</Link>해주세요.
                </Alert>
              )}
              
              <Button variant="outline-secondary" onClick={() => navigate('/books')}>
                목록으로
              </Button>
            </div>
          </Col>
        </Row>
      </Container>

      {/* 대출 확인 모달 */}
      <Modal show={showConfirmModal} onHide={() => setShowConfirmModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>대출 확인</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p><strong>{book.title}</strong>을(를) 대출하시겠습니까?</p>
          <p className="text-muted">대출 기간은 14일입니다.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowConfirmModal(false)}>
            취소
          </Button>
          <Button variant="success" onClick={handleBorrow} disabled={borrowing}>
            {borrowing ? '처리중...' : '대출하기'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default BookDetail;
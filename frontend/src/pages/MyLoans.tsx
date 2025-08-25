import React, { useState, useEffect } from 'react';
import { Container, Table, Badge, Button, Alert, Modal } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { loanAPI } from '../services/api';
import type { Loan, LoanStatus } from '../types';
import { useAuth } from '../context/AuthContext';

const MyLoans: React.FC = () => {
  const { user } = useAuth();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [loanToReturn, setLoanToReturn] = useState<Loan | null>(null);
  const [returning, setReturning] = useState(false);

  useEffect(() => {
    if (user) {
      fetchMyLoans();
    }
  }, [user]);

  const fetchMyLoans = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const response = await loanAPI.getLoansByMember(user.id);
      setLoans(response.data);
    } catch (err) {
      setError('대출 목록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleReturnClick = (loan: Loan) => {
    setLoanToReturn(loan);
    setShowReturnModal(true);
  };

  const handleReturnConfirm = async () => {
    if (!loanToReturn) return;

    try {
      setReturning(true);
      await loanAPI.returnBook(loanToReturn.id);
      
      // 목록 새로고침
      await fetchMyLoans();
      
      setShowReturnModal(false);
      setLoanToReturn(null);
      alert('반납이 완료되었습니다!');
    } catch (err: any) {
      alert(err.response?.data?.message || '반납 중 오류가 발생했습니다.');
    } finally {
      setReturning(false);
    }
  };

  const handleRenewLoan = async (loan: Loan) => {
    try {
      await loanAPI.renewLoan(loan.id);
      await fetchMyLoans();
      alert('대출이 연장되었습니다!');
    } catch (err: any) {
      alert(err.response?.data?.message || '대출 연장 중 오류가 발생했습니다.');
    }
  };

  const getStatusBadge = (status: LoanStatus) => {
    switch (status) {
      case LoanStatus.BORROWED:
        return <Badge bg="success">대출 중</Badge>;
      case LoanStatus.RETURNED:
        return <Badge bg="secondary">반납 완료</Badge>;
      case LoanStatus.OVERDUE:
        return <Badge bg="danger">연체</Badge>;
      default:
        return <Badge bg="secondary">{status}</Badge>;
    }
  };

  const isOverdue = (dueDate: string, status: LoanStatus) => {
    return status === LoanStatus.BORROWED && new Date(dueDate) < new Date();
  };

  const getDaysUntilDue = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (!user) {
    return (
      <Container className="py-4">
        <Alert variant="warning">
          로그인이 필요합니다. <Link to="/login">로그인하기</Link>
        </Alert>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container className="py-4">
        <div className="text-center">로딩 중...</div>
      </Container>
    );
  }

  return (
    <>
      <Container className="py-4">
        <h2>내 대출 목록</h2>
        
        {error && <Alert variant="danger">{error}</Alert>}

        {/* 통계 정보 */}
        <div className="row mb-4">
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title">현재 대출</h5>
                <h3 className="text-primary">
                  {loans.filter(loan => loan.status === LoanStatus.BORROWED).length}권
                </h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title">연체</h5>
                <h3 className="text-danger">
                  {loans.filter(loan => loan.status === LoanStatus.OVERDUE || 
                    isOverdue(loan.dueDate, loan.status)).length}권
                </h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title">총 대출</h5>
                <h3 className="text-info">{loans.length}권</h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title">반납 완료</h5>
                <h3 className="text-success">
                  {loans.filter(loan => loan.status === LoanStatus.RETURNED).length}권
                </h3>
              </div>
            </div>
          </div>
        </div>

        {/* 대출 목록 테이블 */}
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>도서명</th>
              <th>저자</th>
              <th>대출일</th>
              <th>반납예정일</th>
              <th>반납일</th>
              <th>상태</th>
              <th>관리</th>
            </tr>
          </thead>
          <tbody>
            {loans.map(loan => {
              const daysUntilDue = getDaysUntilDue(loan.dueDate);
              const isLoanOverdue = isOverdue(loan.dueDate, loan.status);
              
              return (
                <tr key={loan.id} className={isLoanOverdue ? 'table-danger' : ''}>
                  <td>
                    <Link to={`/books/${loan.bookId}`} className="text-decoration-none">
                      {loan.bookTitle}
                    </Link>
                  </td>
                  <td>{loan.bookAuthor}</td>
                  <td>{new Date(loan.loanDate).toLocaleDateString()}</td>
                  <td>
                    {new Date(loan.dueDate).toLocaleDateString()}
                    {loan.status === LoanStatus.BORROWED && (
                      <div>
                        <small className={`${daysUntilDue < 0 ? 'text-danger' : 
                          daysUntilDue <= 3 ? 'text-warning' : 'text-muted'}`}>
                          {daysUntilDue < 0 ? `${Math.abs(daysUntilDue)}일 연체` :
                           daysUntilDue === 0 ? '오늘 반납' :
                           `${daysUntilDue}일 남음`}
                        </small>
                      </div>
                    )}
                  </td>
                  <td>
                    {loan.returnDate ? new Date(loan.returnDate).toLocaleDateString() : '-'}
                  </td>
                  <td>{getStatusBadge(loan.status)}</td>
                  <td>
                    {loan.status === LoanStatus.BORROWED && (
                      <div className="d-flex gap-1">
                        <Button 
                          variant="success" 
                          size="sm"
                          onClick={() => handleReturnClick(loan)}
                        >
                          반납
                        </Button>
                        {!isLoanOverdue && (
                          <Button 
                            variant="outline-primary" 
                            size="sm"
                            onClick={() => handleRenewLoan(loan)}
                          >
                            연장
                          </Button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>

        {loans.length === 0 && (
          <div className="text-center py-4">
            <p className="text-muted">대출한 도서가 없습니다.</p>
            <Link to="/books">
              <Button variant="primary">도서 검색하기</Button>
            </Link>
          </div>
        )}
      </Container>

      {/* 반납 확인 모달 */}
      <Modal show={showReturnModal} onHide={() => setShowReturnModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>반납 확인</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {loanToReturn && (
            <p>
              <strong>{loanToReturn.bookTitle}</strong>을(를) 반납하시겠습니까?
            </p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowReturnModal(false)}>
            취소
          </Button>
          <Button 
            variant="success" 
            onClick={handleReturnConfirm}
            disabled={returning}
          >
            {returning ? '처리중...' : '반납하기'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default MyLoans;
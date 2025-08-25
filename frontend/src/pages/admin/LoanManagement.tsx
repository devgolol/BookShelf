import React, { useState, useEffect } from 'react';
import { Container, Table, Badge, Button, Alert, Form, InputGroup, Tab, Tabs } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { loanAPI } from '../../services/api';
import type { Loan, LoanStatus } from '../../types';

const LoanManagement: React.FC = () => {
  const [allLoans, setAllLoans] = useState<Loan[]>([]);
  const [overdueLoans, setOverdueLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchLoansData();
  }, []);

  const fetchLoansData = async () => {
    try {
      setLoading(true);
      const [allResponse, overdueResponse] = await Promise.all([
        loanAPI.getAllLoans(),
        loanAPI.getOverdueLoans()
      ]);
      
      setAllLoans(allResponse.data);
      setOverdueLoans(overdueResponse.data);
    } catch (err) {
      setError('대출 데이터를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleReturnBook = async (loanId: number) => {
    try {
      await loanAPI.returnBook(loanId);
      await fetchLoansData();
      alert('반납이 완료되었습니다!');
    } catch (err: any) {
      alert(err.response?.data?.message || '반납 처리 중 오류가 발생했습니다.');
    }
  };

  const handleRenewLoan = async (loanId: number) => {
    try {
      await loanAPI.renewLoan(loanId);
      await fetchLoansData();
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

  const filterLoans = (loans: Loan[]) => {
    if (!searchKeyword.trim()) return loans;
    
    return loans.filter(loan => 
      loan.bookTitle.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      loan.memberName.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      loan.memberCode.toLowerCase().includes(searchKeyword.toLowerCase())
    );
  };

  const getDaysUntilDue = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const renderLoanTable = (loans: Loan[], showActions = true) => (
    <Table striped bordered hover>
      <thead>
        <tr>
          <th>대출 ID</th>
          <th>회원</th>
          <th>도서명</th>
          <th>저자</th>
          <th>대출일</th>
          <th>반납예정일</th>
          <th>반납일</th>
          <th>상태</th>
          {showActions && <th>관리</th>}
        </tr>
      </thead>
      <tbody>
        {filterLoans(loans).map(loan => {
          const daysUntilDue = getDaysUntilDue(loan.dueDate);
          const isOverdue = loan.status === LoanStatus.BORROWED && daysUntilDue < 0;
          
          return (
            <tr key={loan.id} className={isOverdue ? 'table-danger' : ''}>
              <td>{loan.id}</td>
              <td>
                {loan.memberName}
                <br />
                <small className="text-muted">{loan.memberCode}</small>
              </td>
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
              {showActions && (
                <td>
                  {loan.status === LoanStatus.BORROWED && (
                    <div className="d-flex gap-1">
                      <Button 
                        variant="success" 
                        size="sm"
                        onClick={() => handleReturnBook(loan.id)}
                      >
                        반납
                      </Button>
                      {!isOverdue && (
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={() => handleRenewLoan(loan.id)}
                        >
                          연장
                        </Button>
                      )}
                    </div>
                  )}
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </Table>
  );

  if (loading) {
    return (
      <Container className="py-4">
        <div className="text-center">로딩 중...</div>
      </Container>
    );
  }

  const currentLoans = allLoans.filter(loan => loan.status === LoanStatus.BORROWED);
  const returnedLoans = allLoans.filter(loan => loan.status === LoanStatus.RETURNED);

  return (
    <Container className="py-4">
      <h2>대출 관리</h2>
      
      {error && <Alert variant="danger">{error}</Alert>}

      {/* 통계 정보 */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title">전체 대출</h5>
              <h3 className="text-primary">{currentLoans.length}권</h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title">연체</h5>
              <h3 className="text-danger">{overdueLoans.length}권</h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title">오늘 반납 예정</h5>
              <h3 className="text-warning">
                {currentLoans.filter(loan => 
                  getDaysUntilDue(loan.dueDate) === 0
                ).length}권
              </h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title">총 반납 완료</h5>
              <h3 className="text-success">{returnedLoans.length}권</h3>
            </div>
          </div>
        </div>
      </div>

      {/* 검색 */}
      <div className="mb-4">
        <InputGroup style={{ maxWidth: '400px' }}>
          <Form.Control
            type="text"
            placeholder="도서명, 회원명, 회원코드로 검색..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
          />
        </InputGroup>
      </div>

      {/* 탭으로 구분된 대출 목록 */}
      <Tabs 
        activeKey={activeTab} 
        onSelect={(k) => setActiveTab(k || 'all')}
        className="mb-3"
      >
        <Tab eventKey="all" title={`전체 대출 (${allLoans.length})`}>
          {renderLoanTable(allLoans)}
        </Tab>
        
        <Tab eventKey="current" title={`현재 대출 (${currentLoans.length})`}>
          {renderLoanTable(currentLoans)}
        </Tab>
        
        <Tab eventKey="overdue" title={`연체 (${overdueLoans.length})`}>
          {renderLoanTable(overdueLoans)}
        </Tab>
        
        <Tab eventKey="returned" title={`반납 완료 (${returnedLoans.length})`}>
          {renderLoanTable(returnedLoans, false)}
        </Tab>
      </Tabs>

      {filterLoans(
        activeTab === 'all' ? allLoans :
        activeTab === 'current' ? currentLoans :
        activeTab === 'overdue' ? overdueLoans : returnedLoans
      ).length === 0 && (
        <div className="text-center py-4">
          <p className="text-muted">
            {searchKeyword ? '검색 결과가 없습니다.' : '해당 조건의 대출 기록이 없습니다.'}
          </p>
        </div>
      )}
    </Container>
  );
};

export default LoanManagement;
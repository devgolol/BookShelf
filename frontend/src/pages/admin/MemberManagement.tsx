import React, { useState, useEffect } from 'react';
import { Container, Table, Badge, Button, Alert, Form, InputGroup, Modal } from 'react-bootstrap';
import { memberAPI } from '../../services/api';
import type { Member, MemberStatus, Role } from '../../types';

const MemberManagement: React.FC = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [filteredMembers, setFilteredMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState<Member | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchMembers();
  }, []);

  useEffect(() => {
    filterMembers();
  }, [searchKeyword, statusFilter, members]);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const response = await memberAPI.getAllMembers();
      setMembers(response.data);
    } catch (err) {
      setError('회원 목록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const filterMembers = () => {
    let filtered = members;

    // 검색 키워드 필터
    if (searchKeyword.trim()) {
      filtered = filtered.filter(member => 
        member.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        member.email.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        member.memberCode.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        member.phone.includes(searchKeyword)
      );
    }

    // 상태 필터
    if (statusFilter) {
      filtered = filtered.filter(member => member.status === statusFilter);
    }

    setFilteredMembers(filtered);
  };

  const handleSuspendMember = async (memberId: number) => {
    try {
      await memberAPI.suspendMember(memberId);
      await fetchMembers();
      alert('회원이 정지되었습니다.');
    } catch (err: any) {
      alert(err.response?.data?.message || '회원 정지 중 오류가 발생했습니다.');
    }
  };

  const handleActivateMember = async (memberId: number) => {
    try {
      await memberAPI.activateMember(memberId);
      await fetchMembers();
      alert('회원이 활성화되었습니다.');
    } catch (err: any) {
      alert(err.response?.data?.message || '회원 활성화 중 오류가 발생했습니다.');
    }
  };

  const handleDeleteClick = (member: Member) => {
    setMemberToDelete(member);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!memberToDelete) return;

    try {
      setDeleting(true);
      await memberAPI.deleteMember(memberToDelete.id);
      setMembers(members.filter(member => member.id !== memberToDelete.id));
      setShowDeleteModal(false);
      setMemberToDelete(null);
      alert('회원이 삭제되었습니다.');
    } catch (err: any) {
      alert(err.response?.data?.message || '회원 삭제 중 오류가 발생했습니다.');
    } finally {
      setDeleting(false);
    }
  };

  const getStatusBadge = (status: MemberStatus) => {
    switch (status) {
      case MemberStatus.ACTIVE:
        return <Badge bg="success">활성</Badge>;
      case MemberStatus.SUSPENDED:
        return <Badge bg="warning">정지</Badge>;
      case MemberStatus.INACTIVE:
        return <Badge bg="secondary">비활성</Badge>;
      default:
        return <Badge bg="secondary">{status}</Badge>;
    }
  };

  const getRoleBadge = (role: Role) => {
    switch (role) {
      case Role.ADMIN:
        return <Badge bg="danger">관리자</Badge>;
      case Role.MEMBER:
        return <Badge bg="primary">회원</Badge>;
      default:
        return <Badge bg="secondary">{role}</Badge>;
    }
  };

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
        <h2>회원 관리</h2>
        
        {error && <Alert variant="danger">{error}</Alert>}

        {/* 통계 정보 */}
        <div className="row mb-4">
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title">전체 회원</h5>
                <h3 className="text-primary">{members.length}명</h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title">활성 회원</h5>
                <h3 className="text-success">
                  {members.filter(m => m.status === MemberStatus.ACTIVE).length}명
                </h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title">정지 회원</h5>
                <h3 className="text-warning">
                  {members.filter(m => m.status === MemberStatus.SUSPENDED).length}명
                </h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title">관리자</h5>
                <h3 className="text-danger">
                  {members.filter(m => m.role === Role.ADMIN).length}명
                </h3>
              </div>
            </div>
          </div>
        </div>

        {/* 검색 및 필터 */}
        <div className="row mb-4">
          <div className="col-md-8">
            <InputGroup>
              <Form.Control
                type="text"
                placeholder="이름, 이메일, 회원코드, 전화번호로 검색..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </InputGroup>
          </div>
          <div className="col-md-4">
            <Form.Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">모든 상태</option>
              <option value={MemberStatus.ACTIVE}>활성</option>
              <option value={MemberStatus.SUSPENDED}>정지</option>
              <option value={MemberStatus.INACTIVE}>비활성</option>
            </Form.Select>
          </div>
        </div>

        {/* 회원 목록 테이블 */}
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>ID</th>
              <th>회원코드</th>
              <th>이름</th>
              <th>이메일</th>
              <th>전화번호</th>
              <th>가입일</th>
              <th>현재 대출</th>
              <th>상태</th>
              <th>권한</th>
              <th>관리</th>
            </tr>
          </thead>
          <tbody>
            {filteredMembers.map(member => (
              <tr key={member.id}>
                <td>{member.id}</td>
                <td>{member.memberCode}</td>
                <td>{member.name}</td>
                <td>{member.email}</td>
                <td>{member.phone}</td>
                <td>{new Date(member.joinDate).toLocaleDateString()}</td>
                <td className="text-center">
                  <Badge bg={member.currentLoanCount > 0 ? 'info' : 'light'}>
                    {member.currentLoanCount}권
                  </Badge>
                </td>
                <td>{getStatusBadge(member.status)}</td>
                <td>{getRoleBadge(member.role)}</td>
                <td>
                  <div className="d-flex gap-1">
                    {member.status === MemberStatus.ACTIVE ? (
                      <Button 
                        variant="outline-warning" 
                        size="sm"
                        onClick={() => handleSuspendMember(member.id)}
                      >
                        정지
                      </Button>
                    ) : member.status === MemberStatus.SUSPENDED ? (
                      <Button 
                        variant="outline-success" 
                        size="sm"
                        onClick={() => handleActivateMember(member.id)}
                      >
                        활성화
                      </Button>
                    ) : null}
                    
                    {member.role !== Role.ADMIN && (
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => handleDeleteClick(member)}
                      >
                        삭제
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>

        {filteredMembers.length === 0 && (
          <div className="text-center py-4">
            <p className="text-muted">
              {searchKeyword || statusFilter ? '검색 결과가 없습니다.' : '등록된 회원이 없습니다.'}
            </p>
          </div>
        )}
      </Container>

      {/* 삭제 확인 모달 */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>회원 삭제 확인</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {memberToDelete && (
            <div>
              <p>
                <strong>{memberToDelete.name}</strong> 회원을 정말 삭제하시겠습니까?
              </p>
              <div className="alert alert-warning">
                <strong>주의:</strong> 이 작업은 되돌릴 수 없습니다. 
                회원의 모든 데이터가 영구적으로 삭제됩니다.
              </div>
              <ul>
                <li>회원 코드: {memberToDelete.memberCode}</li>
                <li>이메일: {memberToDelete.email}</li>
                <li>현재 대출: {memberToDelete.currentLoanCount}권</li>
              </ul>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            취소
          </Button>
          <Button 
            variant="danger" 
            onClick={handleDeleteConfirm}
            disabled={deleting}
          >
            {deleting ? '삭제 중...' : '삭제'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default MemberManagement;
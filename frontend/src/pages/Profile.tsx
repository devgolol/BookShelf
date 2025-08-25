import React, { useState } from 'react';
import { Container, Card, Form, Button, Alert, Row, Col, Badge } from 'react-bootstrap';
import { memberAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { MemberStatus, Role } from '../types';

const Profile: React.FC = () => {
  const { user, logout, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await memberAPI.updateMember(user.id, formData);
      const updatedUser = { ...user, ...formData };
      updateUser(updatedUser);
      setSuccess('프로필이 성공적으로 업데이트되었습니다.');
    } catch (err: any) {
      setError(err.response?.data?.message || '프로필 업데이트 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setPasswordError('');
    setPasswordSuccess('');

    // 비밀번호 확인 검증
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('새 비밀번호와 확인 비밀번호가 일치하지 않습니다.');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordError('새 비밀번호는 최소 6자 이상이어야 합니다.');
      return;
    }

    setPasswordLoading(true);

    try {
      await memberAPI.updateMember(user.id, { password: passwordData.newPassword });
      setPasswordSuccess('비밀번호가 성공적으로 변경되었습니다.');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (err: any) {
      setPasswordError(err.response?.data?.message || '비밀번호 변경 중 오류가 발생했습니다.');
    } finally {
      setPasswordLoading(false);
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

  if (!user) {
    return (
      <Container className="py-4">
        <Alert variant="warning">
          로그인이 필요합니다.
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <Row>
        <Col md={8} className="mx-auto">
          <h2>내 프로필</h2>
          
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}

          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">기본 정보</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <strong>회원 코드:</strong> {user.memberCode}
                  </div>
                  <div className="mb-3">
                    <strong>이메일:</strong> {user.email}
                  </div>
                  <div className="mb-3">
                    <strong>가입일:</strong> {new Date(user.joinDate).toLocaleDateString()}
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <strong>현재 대출:</strong> 
                    <Badge bg={user.currentLoanCount > 0 ? 'info' : 'light'} className="ms-2">
                      {user.currentLoanCount}권
                    </Badge>
                  </div>
                  <div className="mb-3">
                    <strong>계정 상태:</strong> 
                    <span className="ms-2">{getStatusBadge(user.status)}</span>
                  </div>
                  <div className="mb-3">
                    <strong>권한:</strong> 
                    <span className="ms-2">{getRoleBadge(user.role)}</span>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          <Card>
            <Card.Header>
              <h5 className="mb-0">프로필 수정</h5>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>이름</Form.Label>
                      <Form.Control
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>전화번호</Form.Label>
                      <Form.Control
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                  
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>주소</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={4}
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <div className="d-flex gap-2">
                  <Button 
                    type="submit" 
                    variant="primary" 
                    disabled={loading}
                  >
                    {loading ? '업데이트 중...' : '프로필 업데이트'}
                  </Button>
                  
                  <Button 
                    variant="outline-danger" 
                    onClick={logout}
                  >
                    로그아웃
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>

          <Card className="mt-4">
            <Card.Header>
              <h5 className="mb-0">비밀번호 변경</h5>
            </Card.Header>
            <Card.Body>
              {passwordError && <Alert variant="danger">{passwordError}</Alert>}
              {passwordSuccess && <Alert variant="success">{passwordSuccess}</Alert>}
              
              <Form onSubmit={handlePasswordSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>현재 비밀번호</Form.Label>
                      <Form.Control
                        type="password"
                        name="currentPassword"
                        value={passwordData.currentPassword}
                        onChange={handlePasswordChange}
                        required
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>새 비밀번호</Form.Label>
                      <Form.Control
                        type="password"
                        name="newPassword"
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange}
                        required
                        minLength={6}
                      />
                      <Form.Text className="text-muted">
                        최소 6자 이상 입력해주세요.
                      </Form.Text>
                    </Form.Group>
                  </Col>
                  
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>새 비밀번호 확인</Form.Label>
                      <Form.Control
                        type="password"
                        name="confirmPassword"
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        required
                        minLength={6}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Button 
                  type="submit" 
                  variant="warning" 
                  disabled={passwordLoading}
                >
                  {passwordLoading ? '변경 중...' : '비밀번호 변경'}
                </Button>
              </Form>
            </Card.Body>
          </Card>

          {user.status === MemberStatus.SUSPENDED && (
            <Alert variant="warning" className="mt-3">
              <Alert.Heading>계정 정지 알림</Alert.Heading>
              <p>
                귀하의 계정이 현재 정지 상태입니다. 
                도서 대출 등의 서비스 이용이 제한됩니다.
                자세한 사항은 관리자에게 문의해주세요.
              </p>
            </Alert>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default Profile;
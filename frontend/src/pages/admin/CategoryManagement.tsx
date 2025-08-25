import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Alert, Modal, Form, InputGroup, Card } from 'react-bootstrap';
import { categoryAPI } from '../../services/api';
import type { Category } from '../../types';

const CategoryManagement: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  
  // 모달 관련 상태
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<Category | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  
  // 폼 데이터
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await categoryAPI.getAllCategories();
      setCategories(response.data);
    } catch (err) {
      setError('카테고리 목록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddClick = () => {
    setFormData({ name: '', description: '' });
    setShowAddModal(true);
  };

  const handleEditClick = (category: Category) => {
    setCategoryToEdit(category);
    setFormData({
      name: category.name,
      description: category.description
    });
    setShowEditModal(true);
  };

  const handleDeleteClick = (category: Category) => {
    setCategoryToDelete(category);
    setShowDeleteModal(true);
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    try {
      setSubmitting(true);
      await categoryAPI.createCategory(formData);
      await fetchCategories();
      setShowAddModal(false);
      setFormData({ name: '', description: '' });
      alert('카테고리가 성공적으로 추가되었습니다.');
    } catch (err: any) {
      alert(err.response?.data?.message || '카테고리 추가 중 오류가 발생했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryToEdit || !formData.name.trim()) return;

    try {
      setSubmitting(true);
      await categoryAPI.updateCategory(categoryToEdit.id, formData);
      await fetchCategories();
      setShowEditModal(false);
      setCategoryToEdit(null);
      setFormData({ name: '', description: '' });
      alert('카테고리가 성공적으로 수정되었습니다.');
    } catch (err: any) {
      alert(err.response?.data?.message || '카테고리 수정 중 오류가 발생했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!categoryToDelete) return;

    try {
      setSubmitting(true);
      await categoryAPI.deleteCategory(categoryToDelete.id);
      setCategories(categories.filter(cat => cat.id !== categoryToDelete.id));
      setShowDeleteModal(false);
      setCategoryToDelete(null);
      alert('카테고리가 성공적으로 삭제되었습니다.');
    } catch (err: any) {
      alert(err.response?.data?.message || '카테고리 삭제 중 오류가 발생했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredCategories = categories.filter(category => 
    category.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
    category.description.toLowerCase().includes(searchKeyword.toLowerCase())
  );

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
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>카테고리 관리</h2>
          <Button variant="success" onClick={handleAddClick}>
            카테고리 추가
          </Button>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {/* 통계 정보 */}
        <div className="row mb-4">
          <div className="col-md-4">
            <Card className="text-center">
              <Card.Body>
                <Card.Title>전체 카테고리</Card.Title>
                <h3 className="text-primary">{categories.length}개</h3>
              </Card.Body>
            </Card>
          </div>
          <div className="col-md-4">
            <Card className="text-center">
              <Card.Body>
                <Card.Title>총 도서 수</Card.Title>
                <h3 className="text-success">
                  {categories.reduce((sum, cat) => sum + cat.bookCount, 0)}권
                </h3>
              </Card.Body>
            </Card>
          </div>
          <div className="col-md-4">
            <Card className="text-center">
              <Card.Body>
                <Card.Title>평균 도서/카테고리</Card.Title>
                <h3 className="text-info">
                  {categories.length > 0 ? 
                    Math.round(categories.reduce((sum, cat) => sum + cat.bookCount, 0) / categories.length) : 0}권
                </h3>
              </Card.Body>
            </Card>
          </div>
        </div>

        {/* 검색 */}
        <div className="mb-4">
          <InputGroup style={{ maxWidth: '400px' }}>
            <Form.Control
              type="text"
              placeholder="카테고리명, 설명으로 검색..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </InputGroup>
        </div>

        {/* 카테고리 목록 테이블 */}
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>ID</th>
              <th>카테고리명</th>
              <th>설명</th>
              <th>도서 수</th>
              <th>관리</th>
            </tr>
          </thead>
          <tbody>
            {filteredCategories.map(category => (
              <tr key={category.id}>
                <td>{category.id}</td>
                <td><strong>{category.name}</strong></td>
                <td>{category.description}</td>
                <td className="text-center">
                  <span className={`badge ${category.bookCount > 0 ? 'bg-info' : 'bg-light text-dark'}`}>
                    {category.bookCount}권
                  </span>
                </td>
                <td>
                  <div className="d-flex gap-1">
                    <Button 
                      variant="outline-primary" 
                      size="sm"
                      onClick={() => handleEditClick(category)}
                    >
                      수정
                    </Button>
                    <Button 
                      variant="outline-danger" 
                      size="sm"
                      onClick={() => handleDeleteClick(category)}
                      disabled={category.bookCount > 0}
                      title={category.bookCount > 0 ? "도서가 있는 카테고리는 삭제할 수 없습니다" : ""}
                    >
                      삭제
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>

        {filteredCategories.length === 0 && (
          <div className="text-center py-4">
            <p className="text-muted">
              {searchKeyword ? '검색 결과가 없습니다.' : '등록된 카테고리가 없습니다.'}
            </p>
          </div>
        )}
      </Container>

      {/* 카테고리 추가 모달 */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>카테고리 추가</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleAddSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>카테고리명 *</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
                onChange={handleFormChange}
                placeholder="카테고리명을 입력하세요"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>설명</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={formData.description}
                onChange={handleFormChange}
                placeholder="카테고리 설명을 입력하세요"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>
              취소
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? '추가 중...' : '추가'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* 카테고리 수정 모달 */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>카테고리 수정</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleEditSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>카테고리명 *</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
                onChange={handleFormChange}
                placeholder="카테고리명을 입력하세요"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>설명</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={formData.description}
                onChange={handleFormChange}
                placeholder="카테고리 설명을 입력하세요"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEditModal(false)}>
              취소
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? '수정 중...' : '수정'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* 카테고리 삭제 확인 모달 */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>카테고리 삭제 확인</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {categoryToDelete && (
            <div>
              <p>
                <strong>{categoryToDelete.name}</strong> 카테고리를 정말 삭제하시겠습니까?
              </p>
              <div className="alert alert-warning">
                <strong>주의:</strong> 이 작업은 되돌릴 수 없습니다.
                {categoryToDelete.bookCount > 0 && (
                  <div className="mt-2">
                    현재 이 카테고리에 {categoryToDelete.bookCount}권의 도서가 있어 삭제할 수 없습니다.
                    먼저 해당 도서들을 다른 카테고리로 이동하거나 삭제해주세요.
                  </div>
                )}
              </div>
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
            disabled={submitting || (categoryToDelete && categoryToDelete.bookCount > 0)}
          >
            {submitting ? '삭제 중...' : '삭제'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default CategoryManagement;
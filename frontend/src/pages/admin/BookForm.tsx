import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Card, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { bookAPI, categoryAPI } from '../../services/api';
import type { Book, Category } from '../../types';

const BookForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    publisher: '',
    publishDate: '',
    totalCopies: 1,
    availableCopies: 1,
    description: '',
    imageUrl: '',
    categoryId: ''
  });
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchCategories();
    if (isEdit) {
      fetchBookData();
    }
  }, [id]);

  const fetchCategories = async () => {
    try {
      const response = await categoryAPI.getAllCategories();
      setCategories(response.data);
    } catch (err) {
      console.error('카테고리 로드 실패:', err);
    }
  };

  const fetchBookData = async () => {
    try {
      const response = await bookAPI.getBookById(Number(id));
      const book = response.data;
      
      setFormData({
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        publisher: book.publisher,
        publishDate: book.publishDate,
        totalCopies: book.totalCopies,
        availableCopies: book.availableCopies,
        description: book.description,
        imageUrl: book.imageUrl,
        categoryId: book.categoryId.toString()
      });
    } catch (err) {
      setError('도서 정보를 불러오는데 실패했습니다.');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'totalCopies' || name === 'availableCopies' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (formData.availableCopies > formData.totalCopies) {
        setError('대출 가능 권수는 전체 권수보다 클 수 없습니다.');
        return;
      }

      const bookData = {
        ...formData,
        categoryId: Number(formData.categoryId)
      };

      if (isEdit) {
        await bookAPI.updateBook(Number(id), bookData);
        setSuccess('도서가 성공적으로 수정되었습니다.');
      } else {
        await bookAPI.createBook(bookData as Omit<Book, 'id'>);
        setSuccess('도서가 성공적으로 추가되었습니다.');
      }

      setTimeout(() => {
        navigate('/admin/books');
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || `도서 ${isEdit ? '수정' : '추가'} 중 오류가 발생했습니다.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-4">
      <Card>
        <Card.Header>
          <h4>{isEdit ? '도서 수정' : '도서 추가'}</h4>
        </Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>도서명 *</Form.Label>
                  <Form.Control
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>저자 *</Form.Label>
                  <Form.Control
                    type="text"
                    name="author"
                    value={formData.author}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>ISBN *</Form.Label>
                  <Form.Control
                    type="text"
                    name="isbn"
                    value={formData.isbn}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>출판사 *</Form.Label>
                  <Form.Control
                    type="text"
                    name="publisher"
                    value={formData.publisher}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>출판일 *</Form.Label>
                  <Form.Control
                    type="date"
                    name="publishDate"
                    value={formData.publishDate}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>카테고리 *</Form.Label>
                  <Form.Select
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">카테고리 선택</option>
                    {categories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>전체 권수 *</Form.Label>
                  <Form.Control
                    type="number"
                    name="totalCopies"
                    value={formData.totalCopies}
                    onChange={handleChange}
                    min="1"
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>대출 가능 권수 *</Form.Label>
                  <Form.Control
                    type="number"
                    name="availableCopies"
                    value={formData.availableCopies}
                    onChange={handleChange}
                    min="0"
                    max={formData.totalCopies}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>이미지 URL</Form.Label>
                  <Form.Control
                    type="url"
                    name="imageUrl"
                    value={formData.imageUrl}
                    onChange={handleChange}
                    placeholder="http://example.com/image.jpg"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>도서 소개</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="도서에 대한 간단한 소개를 입력하세요"
              />
            </Form.Group>

            <div className="d-flex gap-2">
              <Button 
                type="submit" 
                variant="primary" 
                disabled={loading}
              >
                {loading ? '처리 중...' : (isEdit ? '수정' : '추가')}
              </Button>
              <Button 
                variant="secondary" 
                onClick={() => navigate('/admin/books')}
              >
                취소
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default BookForm;
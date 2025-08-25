import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, InputGroup, Button, Badge, Alert, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { bookAPI, categoryAPI } from '../services/api';
import type { Book, Category } from '../types';
import { useAuth } from '../context/AuthContext';

const BookList: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);
  
  const { user } = useAuth();

  useEffect(() => {
    fetchBooks();
    fetchCategories();
  }, []);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await bookAPI.getAllBooks();
      setBooks(response.data);
    } catch (err) {
      setError('도서 목록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await categoryAPI.getAllCategories();
      setCategories(response.data);
    } catch (err) {
      console.error('카테고리 로드 실패:', err);
    }
  };

  const handleSearch = async () => {
    if (!searchKeyword.trim()) {
      fetchBooks();
      return;
    }

    try {
      setLoading(true);
      const response = await bookAPI.searchBooks(searchKeyword);
      setBooks(response.data);
    } catch (err) {
      setError('검색 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryFilter = async (categoryId: number | null) => {
    setSelectedCategory(categoryId);
    
    try {
      setLoading(true);
      if (categoryId === null) {
        const response = await bookAPI.getAllBooks();
        setBooks(response.data);
      } else {
        const response = await bookAPI.getBooksByCategory(categoryId);
        setBooks(response.data);
      }
    } catch (err) {
      setError('필터링 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const filteredBooks = showAvailableOnly 
    ? books.filter(book => book.available && book.availableCopies > 0)
    : books;

  if (loading && books.length === 0) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>도서 목록</h2>
        {user?.role === 'ADMIN' && (
          <Link to="/admin/books/add">
            <Button variant="success">도서 추가</Button>
          </Link>
        )}
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* 검색 및 필터 */}
      <Card className="mb-4">
        <Card.Body>
          <Row>
            <Col md={6}>
              <InputGroup>
                <Form.Control
                  type="text"
                  placeholder="도서명, 저자명으로 검색..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
                <Button variant="outline-secondary" onClick={handleSearch}>
                  검색
                </Button>
              </InputGroup>
            </Col>
            <Col md={3}>
              <Form.Select
                value={selectedCategory || ''}
                onChange={(e) => handleCategoryFilter(e.target.value ? Number(e.target.value) : null)}
              >
                <option value="">모든 카테고리</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Form.Select>
            </Col>
            <Col md={3}>
              <Form.Check
                type="checkbox"
                label="대출 가능한 도서만"
                checked={showAvailableOnly}
                onChange={(e) => setShowAvailableOnly(e.target.checked)}
              />
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* 도서 목록 */}
      <Row>
        {filteredBooks.map(book => (
          <Col key={book.id} md={6} lg={4} className="mb-4">
            <Card className="h-100">
              {book.imageUrl && (
                <Card.Img 
                  variant="top" 
                  src={book.imageUrl} 
                  style={{ height: '200px', objectFit: 'cover' }}
                />
              )}
              <Card.Body className="d-flex flex-column">
                <Card.Title className="text-truncate">{book.title}</Card.Title>
                <Card.Subtitle className="mb-2 text-muted">{book.author}</Card.Subtitle>
                
                <div className="mb-2">
                  <Badge bg="secondary" className="me-2">{book.categoryName}</Badge>
                  <Badge bg={book.availableCopies > 0 ? 'success' : 'danger'}>
                    {book.availableCopies > 0 ? '대출 가능' : '대출 중'}
                  </Badge>
                </div>

                <Card.Text className="flex-grow-1 text-truncate">
                  {book.description}
                </Card.Text>

                <div className="mt-auto">
                  <div className="d-flex justify-content-between align-items-center">
                    <small className="text-muted">
                      {book.availableCopies}/{book.totalCopies} 권 보유
                    </small>
                    <Link to={`/books/${book.id}`}>
                      <Button variant="primary" size="sm">상세보기</Button>
                    </Link>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {filteredBooks.length === 0 && !loading && (
        <div className="text-center py-5">
          <h5>검색 결과가 없습니다.</h5>
          <p className="text-muted">다른 키워드로 검색해보세요.</p>
        </div>
      )}

      {loading && (
        <div className="text-center py-3">
          <Spinner animation="border" size="sm" />
        </div>
      )}
    </Container>
  );
};

export default BookList;
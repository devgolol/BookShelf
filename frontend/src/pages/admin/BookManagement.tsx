import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Alert, Modal, Form, InputGroup, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { bookAPI } from '../../services/api';
import type { Book } from '../../types';

const BookManagement: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [filteredBooks, setFilteredBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchBooks();
  }, []);

  useEffect(() => {
    if (searchKeyword.trim() === '') {
      setFilteredBooks(books);
    } else {
      const filtered = books.filter(book => 
        book.title.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        book.author.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        book.isbn.includes(searchKeyword)
      );
      setFilteredBooks(filtered);
    }
  }, [searchKeyword, books]);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await bookAPI.getAllBooks();
      setBooks(response.data);
      setFilteredBooks(response.data);
    } catch (err) {
      setError('도서 목록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (book: Book) => {
    setBookToDelete(book);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!bookToDelete) return;

    try {
      setDeleting(true);
      await bookAPI.deleteBook(bookToDelete.id);
      setBooks(books.filter(book => book.id !== bookToDelete.id));
      setShowDeleteModal(false);
      setBookToDelete(null);
    } catch (err: any) {
      alert(err.response?.data?.message || '도서 삭제 중 오류가 발생했습니다.');
    } finally {
      setDeleting(false);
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
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>도서 관리</h2>
          <Link to="/admin/books/add">
            <Button variant="success">도서 추가</Button>
          </Link>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {/* 검색 */}
        <div className="mb-4">
          <InputGroup style={{ maxWidth: '400px' }}>
            <Form.Control
              type="text"
              placeholder="도서명, 저자명, ISBN으로 검색..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </InputGroup>
        </div>

        {/* 도서 목록 테이블 */}
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>ID</th>
              <th>도서명</th>
              <th>저자</th>
              <th>ISBN</th>
              <th>카테고리</th>
              <th>전체/대출가능</th>
              <th>상태</th>
              <th>관리</th>
            </tr>
          </thead>
          <tbody>
            {filteredBooks.map(book => (
              <tr key={book.id}>
                <td>{book.id}</td>
                <td>
                  <Link to={`/books/${book.id}`} className="text-decoration-none">
                    {book.title}
                  </Link>
                </td>
                <td>{book.author}</td>
                <td>{book.isbn}</td>
                <td>{book.categoryName}</td>
                <td>
                  {book.totalCopies} / {book.availableCopies}
                </td>
                <td>
                  <Badge bg={book.availableCopies > 0 ? 'success' : 'secondary'}>
                    {book.availableCopies > 0 ? '대출가능' : '대출중'}
                  </Badge>
                </td>
                <td>
                  <div className="d-flex gap-1">
                    <Link to={`/admin/books/${book.id}/edit`}>
                      <Button variant="outline-primary" size="sm">수정</Button>
                    </Link>
                    <Button 
                      variant="outline-danger" 
                      size="sm"
                      onClick={() => handleDeleteClick(book)}
                    >
                      삭제
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>

        {filteredBooks.length === 0 && !loading && (
          <div className="text-center py-4">
            <p className="text-muted">
              {searchKeyword ? '검색 결과가 없습니다.' : '등록된 도서가 없습니다.'}
            </p>
          </div>
        )}
      </Container>

      {/* 삭제 확인 모달 */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>도서 삭제 확인</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {bookToDelete && (
            <p>
              <strong>{bookToDelete.title}</strong>을(를) 정말 삭제하시겠습니까?
              <br />
              <small className="text-muted">이 작업은 되돌릴 수 없습니다.</small>
            </p>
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

export default BookManagement;
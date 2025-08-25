package com.project.bookshelf.service;

import com.project.bookshelf.Entity.Book;
import com.project.bookshelf.Entity.Category;
import com.project.bookshelf.repository.BookRepository;
import com.project.bookshelf.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BookService {
    
    private final BookRepository bookRepository;
    private final CategoryRepository categoryRepository;
    
    @Transactional
    public Book createBook(Book book) {
        if (book.getIsbn() != null && bookRepository.findByIsbn(book.getIsbn()).isPresent()) {
            throw new IllegalArgumentException("ISBN이 이미 존재합니다: " + book.getIsbn());
        }
        return bookRepository.save(book);
    }
    
    public Book getBookById(Long id) {
        return bookRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("책을 찾을 수 없습니다. ID: " + id));
    }
    
    public Book getBookByIsbn(String isbn) {
        return bookRepository.findByIsbn(isbn)
                .orElseThrow(() -> new IllegalArgumentException("책을 찾을 수 없습니다. ISBN: " + isbn));
    }
    
    public List<Book> getAllBooks() {
        return bookRepository.findAll();
    }
    
    public List<Book> getAvailableBooks() {
        return bookRepository.findAvailableBooks();
    }
    
    public List<Book> getBooksByCategory(Long categoryId) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new IllegalArgumentException("카테고리를 찾을 수 없습니다. ID: " + categoryId));
        return bookRepository.findByCategory(category);
    }
    
    public List<Book> searchBooks(String keyword) {
        return bookRepository.searchBooks(keyword);
    }
    
    public List<Book> getBooksByTitle(String title) {
        return bookRepository.findByTitleContainingIgnoreCase(title);
    }
    
    public List<Book> getBooksByAuthor(String author) {
        return bookRepository.findByAuthorContainingIgnoreCase(author);
    }
    
    public List<Book> getBooksByPublisher(String publisher) {
        return bookRepository.findByPublisherContainingIgnoreCase(publisher);
    }
    
    @Transactional
    public Book updateBook(Long id, Book updatedBook) {
        Book book = getBookById(id);
        
        if (updatedBook.getTitle() != null) {
            book.setTitle(updatedBook.getTitle());
        }
        if (updatedBook.getAuthor() != null) {
            book.setAuthor(updatedBook.getAuthor());
        }
        if (updatedBook.getIsbn() != null && !updatedBook.getIsbn().equals(book.getIsbn())) {
            if (bookRepository.findByIsbn(updatedBook.getIsbn()).isPresent()) {
                throw new IllegalArgumentException("ISBN이 이미 존재합니다: " + updatedBook.getIsbn());
            }
            book.setIsbn(updatedBook.getIsbn());
        }
        if (updatedBook.getPublisher() != null) {
            book.setPublisher(updatedBook.getPublisher());
        }
        if (updatedBook.getPublishDate() != null) {
            book.setPublishDate(updatedBook.getPublishDate());
        }
        if (updatedBook.getTotalCopies() != null) {
            int diff = updatedBook.getTotalCopies() - book.getTotalCopies();
            book.setTotalCopies(updatedBook.getTotalCopies());
            book.setAvailableCopies(book.getAvailableCopies() + diff);
        }
        if (updatedBook.getDescription() != null) {
            book.setDescription(updatedBook.getDescription());
        }
        if (updatedBook.getImageUrl() != null) {
            book.setImageUrl(updatedBook.getImageUrl());
        }
        if (updatedBook.getCategory() != null) {
            book.setCategory(updatedBook.getCategory());
        }
        
        return bookRepository.save(book);
    }
    
    @Transactional
    public void deleteBook(Long id) {
        Book book = getBookById(id);
        if (book.getAvailableCopies() < book.getTotalCopies()) {
            throw new IllegalStateException("대출 중인 책은 삭제할 수 없습니다.");
        }
        bookRepository.deleteById(id);
    }
    
    @Transactional
    public void borrowBook(Long bookId) {
        Book book = getBookById(bookId);
        book.borrowBook();
        bookRepository.save(book);
    }
    
    @Transactional
    public void returnBook(Long bookId) {
        Book book = getBookById(bookId);
        book.returnBook();
        bookRepository.save(book);
    }
}
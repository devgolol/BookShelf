package com.project.bookshelf.service;

import com.project.bookshelf.Entity.Book;
import com.project.bookshelf.Entity.Loan;
import com.project.bookshelf.Entity.LoanStatus;
import com.project.bookshelf.Entity.Member;
import com.project.bookshelf.repository.LoanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class LoanService {
    
    private final LoanRepository loanRepository;
    private final BookService bookService;
    private final MemberService memberService;
    
    private static final int MAX_LOAN_DAYS = 14;
    private static final int MAX_LOANS_PER_MEMBER = 5;
    
    @Transactional
    public Loan createLoan(Long memberId, Long bookId) {
        Member member = memberService.getMemberById(memberId);
        Book book = bookService.getBookById(bookId);
        
        if (!member.canBorrow()) {
            throw new IllegalStateException("회원이 대출할 수 없는 상태입니다.");
        }
        
        long currentLoans = loanRepository.countByMemberAndStatus(member, LoanStatus.BORROWED);
        if (currentLoans >= MAX_LOANS_PER_MEMBER) {
            throw new IllegalStateException("최대 대출 가능 권수를 초과했습니다. (최대 " + MAX_LOANS_PER_MEMBER + "권)");
        }
        
        if (!book.isAvailable()) {
            throw new IllegalStateException("대출 가능한 책이 없습니다.");
        }
        
        if (loanRepository.findByMemberAndBookAndStatus(member, book, LoanStatus.BORROWED).isPresent()) {
            throw new IllegalStateException("이미 대출중인 책입니다.");
        }
        
        Loan loan = new Loan();
        loan.setMember(member);
        loan.setBook(book);
        loan.setLoanDate(LocalDate.now());
        loan.setDueDate(LocalDate.now().plusDays(MAX_LOAN_DAYS));
        loan.setStatus(LoanStatus.BORROWED);
        
        bookService.borrowBook(bookId);
        
        return loanRepository.save(loan);
    }
    
    @Transactional
    public Loan returnLoan(Long loanId) {
        Loan loan = getLoanById(loanId);
        
        if (loan.getStatus() != LoanStatus.BORROWED) {
            throw new IllegalStateException("대출 중인 도서가 아닙니다.");
        }
        
        loan.setReturnDate(LocalDate.now());
        loan.setStatus(LoanStatus.RETURNED);
        
        // 연체 여부와 관계없이 반납 완료로 상태 변경
        
        bookService.returnBook(loan.getBook().getId());
        
        return loanRepository.save(loan);
    }
    
    @Transactional
    public Loan extendLoan(Long loanId, int days) {
        Loan loan = getLoanById(loanId);
        
        if (loan.getStatus() != LoanStatus.BORROWED) {
            throw new IllegalStateException("대출 중인 도서가 아닙니다.");
        }
        
        if (loan.getExtensionCount() >= 2) {
            throw new IllegalStateException("연장 가능 횟수를 초과했습니다. (최대 2회)");
        }
        
        if (LocalDate.now().isAfter(loan.getDueDate())) {
            throw new IllegalStateException("연체된 도서는 연장할 수 없습니다.");
        }
        
        loan.setDueDate(loan.getDueDate().plusDays(days));
        loan.setExtensionCount(loan.getExtensionCount() + 1);
        
        return loanRepository.save(loan);
    }
    
    public Loan getLoanById(Long id) {
        return loanRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("대출 기록을 찾을 수 없습니다. ID: " + id));
    }
    
    public List<Loan> getAllLoans() {
        return loanRepository.findAll();
    }
    
    public List<Loan> getLoansByMember(Long memberId) {
        Member member = memberService.getMemberById(memberId);
        return loanRepository.findByMember(member);
    }
    
    public List<Loan> getLoansByBook(Long bookId) {
        Book book = bookService.getBookById(bookId);
        return loanRepository.findByBook(book);
    }
    
    public List<Loan> getLoansByStatus(LoanStatus status) {
        return loanRepository.findByStatus(status);
    }
    
    public List<Loan> getCurrentLoansByMember(Long memberId) {
        Member member = memberService.getMemberById(memberId);
        return loanRepository.findByMemberAndStatus(member, LoanStatus.BORROWED);
    }
    
    public List<Loan> getOverdueLoans() {
        return loanRepository.findOverdueLoans(LoanStatus.BORROWED, LocalDate.now());
    }
    
    @Transactional
    public void updateOverdueStatus() {
        List<Loan> overdueLoans = getOverdueLoans();
        for (Loan loan : overdueLoans) {
            loan.setStatus(LoanStatus.OVERDUE);
            loanRepository.save(loan);
        }
    }
}
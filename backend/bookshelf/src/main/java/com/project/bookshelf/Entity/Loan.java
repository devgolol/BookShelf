package com.project.bookshelf.Entity;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "loans")
@Getter
@Setter
public class Loan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // === 연관관계 ===
    @ManyToOne(fetch = FetchType.LAZY)  // 지연 로딩으로 성능 최적화
    @JoinColumn(name = "book_id", nullable = false)  // 외래키 컬럼명
    private Book book;  // 대출한 책

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;  // 대출한 회원

    // === 날짜 정보 ===
    @Column(nullable = false)
    private LocalDate loanDate;  // 대출일

    @Column(nullable = false)
    private LocalDate dueDate;   // 반납 예정일

    private LocalDate returnDate;  // 실제 반납일 (null이면 미반납)

    // === 상태 및 기타 ===
    @Enumerated(EnumType.STRING)  // Enum을 문자열로 DB에 저장
    @Column(nullable = false)
    private LoanStatus status;  // 대출 상태

    @Column
    private Integer fine;  // 연체료 (원 단위)

    @Column(nullable = false)
    private Integer extensionCount = 0;  // 연장 횟수

    // === 생성자 ===
    public Loan() {
        this.loanDate = LocalDate.now();
        this.dueDate = LocalDate.now().plusDays(14);
        this.status = LoanStatus.BORROWED;
        this.fine = 0;
        this.extensionCount = 0;
    }

    public Loan(Book book, Member member) {
        this();
        this.book = book;
        this.member = member;
    }

    // === 비즈니스 로직 메서드 ===
    
    // 연체 여부 확인
    public boolean isOverdue() {
        return returnDate == null && LocalDate.now().isAfter(dueDate);
    }
    
    // 반납 처리
    public void returnBook() {
        if (this.status == LoanStatus.RETURNED) {
            throw new IllegalStateException("이미 반납된 책입니다.");
        }
        
        this.returnDate = LocalDate.now();
        this.status = LoanStatus.RETURNED;
        
        // 연체료 계산 (하루당 100원)
        if (isOverdue()) {
            long overdueDays = LocalDate.now().toEpochDay() - dueDate.toEpochDay();
            this.fine = (int) (overdueDays * 100);
        }
    }
    
    // 대출 기간 (일 단위)
    public long getLoanDuration() {
        LocalDate endDate = (returnDate != null) ? returnDate : LocalDate.now();
        return endDate.toEpochDay() - loanDate.toEpochDay();
    }
}
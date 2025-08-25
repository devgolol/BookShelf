package com.project.bookshelf.repository;

import com.project.bookshelf.Entity.Book;
import com.project.bookshelf.Entity.Loan;
import com.project.bookshelf.Entity.LoanStatus;
import com.project.bookshelf.Entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface LoanRepository extends JpaRepository<Loan, Long> {
    
    List<Loan> findByMember(Member member);
    
    List<Loan> findByBook(Book book);
    
    List<Loan> findByStatus(LoanStatus status);
    
    List<Loan> findByMemberAndStatus(Member member, LoanStatus status);
    
    Optional<Loan> findByMemberAndBookAndStatus(Member member, Book book, LoanStatus status);
    
    @Query("SELECT l FROM Loan l WHERE l.status = :status AND l.dueDate < :currentDate")
    List<Loan> findOverdueLoans(@Param("status") LoanStatus status, @Param("currentDate") LocalDate currentDate);
    
    @Query("SELECT COUNT(l) FROM Loan l WHERE l.member = :member AND l.status = :status")
    long countByMemberAndStatus(@Param("member") Member member, @Param("status") LoanStatus status);
}
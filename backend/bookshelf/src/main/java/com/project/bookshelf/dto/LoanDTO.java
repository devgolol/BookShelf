package com.project.bookshelf.dto;

import com.project.bookshelf.Entity.LoanStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoanDTO {
    private Long id;
    private Long memberId;
    private String memberName;
    private String memberCode;
    private Long bookId;
    private String bookTitle;
    private String bookIsbn;
    private LocalDate loanDate;
    private LocalDate dueDate;
    private LocalDate returnDate;
    private LoanStatus status;
    private Integer extensionCount;
    private boolean overdue;
}
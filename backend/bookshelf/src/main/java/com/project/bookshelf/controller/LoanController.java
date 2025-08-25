package com.project.bookshelf.controller;

import com.project.bookshelf.Entity.Loan;
import com.project.bookshelf.Entity.LoanStatus;
import com.project.bookshelf.dto.LoanDTO;
import com.project.bookshelf.service.LoanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/loans")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class LoanController {
    
    private final LoanService loanService;
    
    @PostMapping
    public ResponseEntity<LoanDTO> createLoan(@RequestBody Map<String, Long> request) {
        Long memberId = request.get("memberId");
        Long bookId = request.get("bookId");
        
        Loan createdLoan = loanService.createLoan(memberId, bookId);
        return ResponseEntity.status(HttpStatus.CREATED).body(convertToDTO(createdLoan));
    }
    
    @PostMapping("/{id}/return")
    public ResponseEntity<LoanDTO> returnLoan(@PathVariable Long id) {
        Loan returnedLoan = loanService.returnLoan(id);
        return ResponseEntity.ok(convertToDTO(returnedLoan));
    }
    
    @PostMapping("/{id}/extend")
    public ResponseEntity<LoanDTO> extendLoan(@PathVariable Long id, @RequestParam(defaultValue = "7") int days) {
        Loan extendedLoan = loanService.extendLoan(id, days);
        return ResponseEntity.ok(convertToDTO(extendedLoan));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<LoanDTO> getLoan(@PathVariable Long id) {
        Loan loan = loanService.getLoanById(id);
        return ResponseEntity.ok(convertToDTO(loan));
    }
    
    @GetMapping
    public ResponseEntity<List<LoanDTO>> getAllLoans() {
        List<Loan> loans = loanService.getAllLoans();
        List<LoanDTO> loanDTOs = loans.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(loanDTOs);
    }
    
    @GetMapping("/member/{memberId}")
    public ResponseEntity<List<LoanDTO>> getLoansByMember(@PathVariable Long memberId) {
        List<Loan> loans = loanService.getLoansByMember(memberId);
        List<LoanDTO> loanDTOs = loans.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(loanDTOs);
    }
    
    @GetMapping("/member/{memberId}/current")
    public ResponseEntity<List<LoanDTO>> getCurrentLoansByMember(@PathVariable Long memberId) {
        List<Loan> loans = loanService.getCurrentLoansByMember(memberId);
        List<LoanDTO> loanDTOs = loans.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(loanDTOs);
    }
    
    @GetMapping("/book/{bookId}")
    public ResponseEntity<List<LoanDTO>> getLoansByBook(@PathVariable Long bookId) {
        List<Loan> loans = loanService.getLoansByBook(bookId);
        List<LoanDTO> loanDTOs = loans.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(loanDTOs);
    }
    
    @GetMapping("/status/{status}")
    public ResponseEntity<List<LoanDTO>> getLoansByStatus(@PathVariable LoanStatus status) {
        List<Loan> loans = loanService.getLoansByStatus(status);
        List<LoanDTO> loanDTOs = loans.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(loanDTOs);
    }
    
    @GetMapping("/overdue")
    public ResponseEntity<List<LoanDTO>> getOverdueLoans() {
        List<Loan> loans = loanService.getOverdueLoans();
        List<LoanDTO> loanDTOs = loans.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(loanDTOs);
    }
    
    @PostMapping("/update-overdue-status")
    public ResponseEntity<Void> updateOverdueStatus() {
        loanService.updateOverdueStatus();
        return ResponseEntity.ok().build();
    }
    
    private LoanDTO convertToDTO(Loan loan) {
        LoanDTO dto = new LoanDTO();
        dto.setId(loan.getId());
        dto.setMemberId(loan.getMember().getId());
        dto.setMemberName(loan.getMember().getName());
        dto.setMemberCode(loan.getMember().getMemberCode());
        dto.setBookId(loan.getBook().getId());
        dto.setBookTitle(loan.getBook().getTitle());
        dto.setBookIsbn(loan.getBook().getIsbn());
        dto.setLoanDate(loan.getLoanDate());
        dto.setDueDate(loan.getDueDate());
        dto.setReturnDate(loan.getReturnDate());
        dto.setStatus(loan.getStatus());
        dto.setExtensionCount(loan.getExtensionCount());
        dto.setOverdue(loan.getDueDate() != null && LocalDate.now().isAfter(loan.getDueDate()) 
                     && loan.getStatus() == LoanStatus.BORROWED);
        return dto;
    }
}
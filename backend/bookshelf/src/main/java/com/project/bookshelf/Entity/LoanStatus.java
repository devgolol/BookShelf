package com.project.bookshelf.Entity;

public enum LoanStatus {
    BORROWED("대출중"),
    RETURNED("반납완료"),
    OVERDUE("연체중");
    
    private final String description;
    
    LoanStatus(String description) {
        this.description = description;
    }
    
    public String getDescription() {
        return description;
    }
}
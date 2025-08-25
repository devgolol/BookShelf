package com.project.bookshelf.Entity;

public enum Role {
    MEMBER("일반사용자"),
    ADMIN("관리자");
    
    private final String description;
    
    Role(String description) {
        this.description = description;
    }
    
    public String getDescription() {
        return description;
    }
}
package com.project.bookshelf.Entity;

public enum MemberStatus {
    ACTIVE("활성"),
    SUSPENDED("정지"),
    INACTIVE("비활성");
    
    private final String description;
    
    MemberStatus(String description) {
        this.description = description;
    }
    
    public String getDescription() {
        return description;
    }
}
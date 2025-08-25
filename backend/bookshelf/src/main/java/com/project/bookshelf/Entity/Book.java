package com.project.bookshelf.Entity;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;


import org.hibernate.annotations.ColumnDefault;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "books")
@Getter
@Setter
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title; //제목
    
    @Column(nullable = false, length = 100)
    private String author; //저자
    
    @Column(unique = true, length = 20)
    private String isbn; //ISBN 출판번호

    @Column(length = 100)
    private String publisher; //출판사

    private LocalDate publishDate; //출간일

    @Column(nullable = false)
    @ColumnDefault("1") //기본값 설정
    private Integer totalCopies; //총 보유 수량

    @Column(nullable = false)
    @ColumnDefault("1")
    private Integer availableCopies; // 대출 가능 수량

    @Column(columnDefinition = "TEXT")
    private String description; //책 설명

    private String imageUrl; //책 표지 이미지

    @ManyToOne
    @JoinColumn(name = "category_id")
    private Category category; //카테고리

    @OneToMany(mappedBy = "book", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Loan> loans = new ArrayList<>(); // 대출기록용

    public Book() {
        this.totalCopies = 1;
        this.availableCopies = 1;
    }

    public Book(String title, String author, String isbn, Category category) {
        this();
        this.title = title;
        this.author = author;
        this.isbn = isbn;
        this.category = category;
    }

    //대출 가능 여부
    public boolean isAvailable() {
        return this.availableCopies > 0;
    }

    public void borrowBook() {
        if(!isAvailable()) {
            throw new IllegalStateException("대출 가능한 책이 없습니다.");
        }
        this.availableCopies--;
    }

    public void returnBook() {
        if(this.availableCopies >= this.totalCopies) {
            throw new IllegalStateException("반납 가능한 수량을 초과했습니다.");
        }
        this.availableCopies++;
    }

}

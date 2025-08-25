package com.project.bookshelf.Entity;

import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name =  "categories")
@Getter
@Setter
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50, unique = true)
    private String name;

    @Column(length = 200)
    private String description;

    @OneToMany(mappedBy = "category", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Book> books = new ArrayList<>();

    public Category() {
    }

    public Category(String name, String description) {
        this.name = name;
        this.description = description;
    }
    // 이 카테고리에 속한 책의 총 개수
    public int getBookCount() {
        return this.books.size();
    }

    // 이 카테고리에 책 추가 (양방향 관계 설정)
    public void addBook(Book book) {
        this.books.add(book);
        book.setCategory(this);
    }
    // 이 카테고리에서 책 제거 (양방향 관계 해제)
    public void removeBook(Book book) {
        this.books.remove(book);
        book.setCategory(null);
    }

}

package com.project.bookshelf.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookDTO {
    private Long id;
    private String title;
    private String author;
    private String isbn;
    private String publisher;
    private LocalDate publishDate;
    private Integer totalCopies;
    private Integer availableCopies;
    private String description;
    private String imageUrl;
    private Long categoryId;
    private String categoryName;
    private boolean available;
}
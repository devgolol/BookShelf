package com.project.bookshelf.service;

import com.project.bookshelf.Entity.Category;
import com.project.bookshelf.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CategoryService {
    
    private final CategoryRepository categoryRepository;
    
    @Transactional
    public Category createCategory(Category category) {
        if (categoryRepository.existsByName(category.getName())) {
            throw new IllegalArgumentException("카테고리가 이미 존재합니다: " + category.getName());
        }
        return categoryRepository.save(category);
    }
    
    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("카테고리를 찾을 수 없습니다. ID: " + id));
    }
    
    public Category getCategoryByName(String name) {
        return categoryRepository.findByName(name)
                .orElseThrow(() -> new IllegalArgumentException("카테고리를 찾을 수 없습니다: " + name));
    }
    
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }
    
    @Transactional
    public Category updateCategory(Long id, Category updatedCategory) {
        Category category = getCategoryById(id);
        
        if (updatedCategory.getName() != null && !updatedCategory.getName().equals(category.getName())) {
            if (categoryRepository.existsByName(updatedCategory.getName())) {
                throw new IllegalArgumentException("카테고리 이름이 이미 존재합니다: " + updatedCategory.getName());
            }
            category.setName(updatedCategory.getName());
        }
        
        if (updatedCategory.getDescription() != null) {
            category.setDescription(updatedCategory.getDescription());
        }
        
        return categoryRepository.save(category);
    }
    
    @Transactional
    public void deleteCategory(Long id) {
        Category category = getCategoryById(id);
        if (!category.getBooks().isEmpty()) {
            throw new IllegalStateException("책이 존재하는 카테고리는 삭제할 수 없습니다.");
        }
        categoryRepository.deleteById(id);
    }
}
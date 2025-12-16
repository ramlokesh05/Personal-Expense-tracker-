package com.finance.expenseintelligence.controller;

import com.finance.expenseintelligence.model.Category;
import com.finance.expenseintelligence.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class CategoryController {
    
    private final CategoryRepository categoryRepository;
    
    @GetMapping
    public ResponseEntity<List<Category>> getAllCategories() {
        return ResponseEntity.ok(categoryRepository.findAll());
    }
    
    @GetMapping("/default")
    public ResponseEntity<List<Category>> getDefaultCategories() {
        return ResponseEntity.ok(categoryRepository.findByIsDefaultTrue());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Category> getCategoryById(@PathVariable Long id) {
        return categoryRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/type/{type}")
    public ResponseEntity<List<Category>> getCategoriesByType(@PathVariable Category.CategoryType type) {
        return ResponseEntity.ok(categoryRepository.findByType(type));
    }
    
    @PostMapping
    public ResponseEntity<Category> createCategory(@RequestBody Category category) {
        // Set default values if not provided
        if (category.getCreatedAt() == null) {
            category.setCreatedAt(java.time.LocalDateTime.now());
        }
        if (category.getIsDefault() == null) {
            category.setIsDefault(false);
        }
        if (category.getType() == null) {
            category.setType(Category.CategoryType.EXPENSE);
        }
        
        Category savedCategory = categoryRepository.save(category);
        return ResponseEntity.ok(savedCategory);
    }
}

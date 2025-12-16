package com.finance.expenseintelligence.config;

import com.finance.expenseintelligence.model.Category;
import com.finance.expenseintelligence.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {
    
    private final CategoryRepository categoryRepository;
    
    @Override
    public void run(String... args) {
        if (categoryRepository.count() == 0) {
            initializeDefaultCategories();
        }
    }
    
    private void initializeDefaultCategories() {
        List<Category> defaultCategories = Arrays.asList(
            Category.builder()
                .name("Food and Dining")
                .description("Restaurants, food delivery, meals")
                .type(Category.CategoryType.EXPENSE)
                .icon("🍔")
                .color("#FF6B6B")
                .isDefault(true)
                .build(),
            
            Category.builder()
                .name("Movies or Entertainment")
                .description("Movies, games, hobbies, subscriptions")
                .type(Category.CategoryType.EXPENSE)
                .icon("🎬")
                .color("#F38181")
                .isDefault(true)
                .build(),
            
            Category.builder()
                .name("Travelling")
                .description("Flights, hotels, vacation expenses")
                .type(Category.CategoryType.EXPENSE)
                .icon("✈️")
                .color("#FFD93D")
                .isDefault(true)
                .build(),
            
            Category.builder()
                .name("Shopping")
                .description("Clothing, electronics, personal items")
                .type(Category.CategoryType.EXPENSE)
                .icon("🛍️")
                .color("#95E1D3")
                .isDefault(true)
                .build(),
            
            Category.builder()
                .name("Healthcare")
                .description("Medical expenses, pharmacy, insurance")
                .type(Category.CategoryType.EXPENSE)
                .icon("⚕️")
                .color("#FCBAD3")
                .isDefault(true)
                .build(),
            
            Category.builder()
                .name("Emergency")
                .description("Emergency expenses and urgent needs")
                .type(Category.CategoryType.EXPENSE)
                .icon("🚨")
                .color("#FF4444")
                .isDefault(true)
                .build(),
            
            Category.builder()
                .name("Personal")
                .description("Personal care, salon, gym")
                .type(Category.CategoryType.EXPENSE)
                .icon("💆")
                .color("#C9B8E0")
                .isDefault(true)
                .build(),
            
            Category.builder()
                .name("Groceries")
                .description("Grocery shopping, household items")
                .type(Category.CategoryType.EXPENSE)
                .icon("🛒")
                .color("#6BCB77")
                .isDefault(true)
                .build(),
            
            Category.builder()
                .name("Academic")
                .description("Books, courses, tuition, training")
                .type(Category.CategoryType.EXPENSE)
                .icon("📚")
                .color("#A8D8EA")
                .isDefault(true)
                .build(),
            
            Category.builder()
                .name("Miscellaneous")
                .description("Other miscellaneous expenses")
                .type(Category.CategoryType.EXPENSE)
                .icon("📦")
                .color("#9E9E9E")
                .isDefault(true)
                .build()
        );
        
        categoryRepository.saveAll(defaultCategories);
        System.out.println("✅ Default categories initialized successfully!");
    }
}

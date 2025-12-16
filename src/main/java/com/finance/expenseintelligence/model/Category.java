package com.finance.expenseintelligence.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "categories")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Category {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String name;
    
    private String description;
    
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private CategoryType type = CategoryType.EXPENSE;
    
    private String icon;
    private String color;
    
    @Column(nullable = false)
    @Builder.Default
    private Boolean isDefault = false;
    
    @Column(nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @OneToMany(mappedBy = "category")
    private List<Expense> expenses = new ArrayList<>();
    
    @OneToMany(mappedBy = "category")
    private List<Budget> budgets = new ArrayList<>();
    
    public enum CategoryType {
        EXPENSE, INCOME, SAVINGS
    }
}

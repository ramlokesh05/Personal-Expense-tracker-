package com.finance.expenseintelligence.repository;

import com.finance.expenseintelligence.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    List<Category> findByIsDefaultTrue();
    Optional<Category> findByName(String name);
    List<Category> findByType(Category.CategoryType type);
}

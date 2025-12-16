package com.finance.expenseintelligence.repository;

import com.finance.expenseintelligence.model.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, Long> {
    List<Budget> findByUserId(Long userId);
    
    List<Budget> findByUserIdAndIsActiveTrue(Long userId);
    
    List<Budget> findByUserIdAndCategoryId(Long userId, Long categoryId);
    
    @Query("SELECT b FROM Budget b WHERE b.user.id = :userId AND b.startDate <= :date AND b.endDate >= :date AND b.isActive = true")
    List<Budget> findActiveBudgetsForUserOnDate(@Param("userId") Long userId, @Param("date") LocalDate date);
    
    @Query("SELECT b FROM Budget b WHERE b.isActive = true AND (b.spent / b.amount * 100) >= b.alertThreshold")
    List<Budget> findBudgetsExceedingThreshold();
}

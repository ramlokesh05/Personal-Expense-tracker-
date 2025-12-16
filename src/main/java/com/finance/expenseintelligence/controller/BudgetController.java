package com.finance.expenseintelligence.controller;

import com.finance.expenseintelligence.dto.BudgetDTO;
import com.finance.expenseintelligence.model.Budget;
import com.finance.expenseintelligence.model.Category;
import com.finance.expenseintelligence.model.User;
import com.finance.expenseintelligence.repository.BudgetRepository;
import com.finance.expenseintelligence.repository.CategoryRepository;
import com.finance.expenseintelligence.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/budgets")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class BudgetController {
    
    private final BudgetRepository budgetRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    
    @GetMapping
    public ResponseEntity<List<BudgetDTO>> getAllBudgets(Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        List<Budget> budgets = budgetRepository.findByUserId(user.getId());
        List<BudgetDTO> budgetDTOs = budgets.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(budgetDTOs);
    }
    
    @PostMapping
    public ResponseEntity<BudgetDTO> createBudget(@RequestBody BudgetDTO budgetDTO, Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Category category = categoryRepository.findById(budgetDTO.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));
        
        Budget budget = Budget.builder()
                .amount(budgetDTO.getAmount())
                .spent(0.0)
                .period(Budget.BudgetPeriod.valueOf(budgetDTO.getPeriod()))
                .startDate(budgetDTO.getStartDate())
                .endDate(budgetDTO.getEndDate())
                .alertThreshold(budgetDTO.getAlertThreshold())
                .alertEnabled(budgetDTO.getAlertEnabled())
                .isActive(true)
                .user(user)
                .category(category)
                .build();
        
        Budget savedBudget = budgetRepository.save(budget);
        return ResponseEntity.ok(convertToDTO(savedBudget));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<BudgetDTO> updateBudget(@PathVariable Long id, @RequestBody BudgetDTO budgetDTO, Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Budget not found"));
        
        if (!budget.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).build();
        }
        
        Category category = categoryRepository.findById(budgetDTO.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));
        
        budget.setAmount(budgetDTO.getAmount());
        budget.setPeriod(Budget.BudgetPeriod.valueOf(budgetDTO.getPeriod()));
        budget.setStartDate(budgetDTO.getStartDate());
        budget.setEndDate(budgetDTO.getEndDate());
        budget.setAlertThreshold(budgetDTO.getAlertThreshold());
        budget.setAlertEnabled(budgetDTO.getAlertEnabled());
        budget.setCategory(category);
        
        Budget updatedBudget = budgetRepository.save(budget);
        return ResponseEntity.ok(convertToDTO(updatedBudget));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBudget(@PathVariable Long id, Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Budget not found"));
        
        if (!budget.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).build();
        }
        
        budgetRepository.delete(budget);
        return ResponseEntity.ok().build();
    }
    
    private BudgetDTO convertToDTO(Budget budget) {
        return BudgetDTO.builder()
                .id(budget.getId())
                .amount(budget.getAmount())
                .spent(budget.getSpent())
                .period(budget.getPeriod().name())
                .startDate(budget.getStartDate())
                .endDate(budget.getEndDate())
                .alertThreshold(budget.getAlertThreshold())
                .alertEnabled(budget.getAlertEnabled())
                .isActive(budget.getIsActive())
                .categoryId(budget.getCategory().getId())
                .categoryName(budget.getCategory().getName())
                .build();
    }
}

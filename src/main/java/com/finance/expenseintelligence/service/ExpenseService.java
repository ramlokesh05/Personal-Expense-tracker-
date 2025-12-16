package com.finance.expenseintelligence.service;

import com.finance.expenseintelligence.dto.ExpenseDTO;
import com.finance.expenseintelligence.model.Category;
import com.finance.expenseintelligence.model.Expense;
import com.finance.expenseintelligence.model.User;
import com.finance.expenseintelligence.repository.CategoryRepository;
import com.finance.expenseintelligence.repository.ExpenseRepository;
import com.finance.expenseintelligence.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExpenseService {
    
    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    
    @Transactional
    public ExpenseDTO createExpense(ExpenseDTO expenseDTO) {
        User user = userRepository.findById(expenseDTO.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Category category = categoryRepository.findById(expenseDTO.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));
        
        Expense expense = Expense.builder()
                .user(user)
                .category(category)
                .amount(expenseDTO.getAmount())
                .description(expenseDTO.getDescription())
                .date(expenseDTO.getDate())
                .paymentMethod(expenseDTO.getPaymentMethod() != null ? 
                        Expense.PaymentMethod.valueOf(expenseDTO.getPaymentMethod()) : 
                        Expense.PaymentMethod.CASH)
                .merchant(expenseDTO.getMerchant())
                .notes(expenseDTO.getNotes())
                .isRecurring(expenseDTO.getIsRecurring() != null ? expenseDTO.getIsRecurring() : false)
                .recurrenceFrequency(expenseDTO.getRecurrenceFrequency() != null ? 
                        Expense.RecurrenceFrequency.valueOf(expenseDTO.getRecurrenceFrequency()) : null)
                .tags(expenseDTO.getTags())
                .receiptUrl(expenseDTO.getReceiptUrl())
                .build();
        
        Expense saved = expenseRepository.save(expense);
        return convertToDTO(saved);
    }
    
    @Transactional(readOnly = true)
    public List<ExpenseDTO> getExpensesByUser(Long userId) {
        return expenseRepository.findByUserId(userId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public List<ExpenseDTO> getExpensesByDateRange(Long userId, LocalDate startDate, LocalDate endDate) {
        return expenseRepository.findByUserIdAndDateBetween(userId, startDate, endDate)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public Double getTotalExpenses(Long userId, LocalDate startDate, LocalDate endDate) {
        Double total = expenseRepository.getTotalExpenseByUserAndDateRange(userId, startDate, endDate);
        return total != null ? total : 0.0;
    }
    
    @Transactional
    public ExpenseDTO updateExpense(Long id, ExpenseDTO expenseDTO) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Expense not found"));
        
        if (expenseDTO.getCategoryId() != null) {
            Category category = categoryRepository.findById(expenseDTO.getCategoryId())
                    .orElseThrow(() -> new RuntimeException("Category not found"));
            expense.setCategory(category);
        }
        
        if (expenseDTO.getAmount() != null) expense.setAmount(expenseDTO.getAmount());
        if (expenseDTO.getDescription() != null) expense.setDescription(expenseDTO.getDescription());
        if (expenseDTO.getDate() != null) expense.setDate(expenseDTO.getDate());
        if (expenseDTO.getPaymentMethod() != null) 
            expense.setPaymentMethod(Expense.PaymentMethod.valueOf(expenseDTO.getPaymentMethod()));
        if (expenseDTO.getMerchant() != null) expense.setMerchant(expenseDTO.getMerchant());
        if (expenseDTO.getNotes() != null) expense.setNotes(expenseDTO.getNotes());
        if (expenseDTO.getTags() != null) expense.setTags(expenseDTO.getTags());
        
        Expense updated = expenseRepository.save(expense);
        return convertToDTO(updated);
    }
    
    @Transactional
    public void deleteExpense(Long id) {
        expenseRepository.deleteById(id);
    }
    
    private ExpenseDTO convertToDTO(Expense expense) {
        return ExpenseDTO.builder()
                .id(expense.getId())
                .userId(expense.getUser().getId())
                .categoryId(expense.getCategory().getId())
                .categoryName(expense.getCategory().getName())
                .amount(expense.getAmount())
                .description(expense.getDescription())
                .date(expense.getDate())
                .paymentMethod(expense.getPaymentMethod().name())
                .merchant(expense.getMerchant())
                .notes(expense.getNotes())
                .isRecurring(expense.getIsRecurring())
                .recurrenceFrequency(expense.getRecurrenceFrequency() != null ? 
                        expense.getRecurrenceFrequency().name() : null)
                .tags(expense.getTags())
                .receiptUrl(expense.getReceiptUrl())
                .build();
    }
}

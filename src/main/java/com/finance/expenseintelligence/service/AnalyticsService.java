package com.finance.expenseintelligence.service;

import com.finance.expenseintelligence.dto.MonthlyAnalyticsDTO;
import com.finance.expenseintelligence.model.Budget;
import com.finance.expenseintelligence.model.Expense;
import com.finance.expenseintelligence.repository.BudgetRepository;
import com.finance.expenseintelligence.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {
    
    private final ExpenseRepository expenseRepository;
    private final BudgetRepository budgetRepository;
    
    @Transactional(readOnly = true)
    public MonthlyAnalyticsDTO getMonthlyAnalytics(Long userId, int year, int month) {
        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.plusMonths(1).minusDays(1);
        
        List<Expense> expenses = expenseRepository.findExpensesByUserAndDateRange(userId, startDate, endDate);
        
        Double totalExpenses = expenses.stream()
                .mapToDouble(Expense::getAmount)
                .sum();
        
        Map<String, Double> expensesByCategory = expenses.stream()
                .collect(Collectors.groupingBy(
                        e -> e.getCategory().getName(),
                        Collectors.summingDouble(Expense::getAmount)
                ));
        
        Map<String, Double> dailyExpenses = expenses.stream()
                .collect(Collectors.groupingBy(
                        e -> e.getDate().format(DateTimeFormatter.ISO_DATE),
                        Collectors.summingDouble(Expense::getAmount)
                ));
        
        String topSpendingCategory = expensesByCategory.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse("N/A");
        
        Double averageDailyExpense = totalExpenses / startDate.lengthOfMonth();
        
        List<Budget> budgets = budgetRepository.findActiveBudgetsForUserOnDate(userId, startDate);
        
        Map<String, MonthlyAnalyticsDTO.BudgetStatus> budgetStatuses = new HashMap<>();
        double totalBudgeted = 0.0;
        double totalSpent = 0.0;
        
        for (Budget budget : budgets) {
            budgetStatuses.put(budget.getCategory().getName(), 
                    MonthlyAnalyticsDTO.BudgetStatus.builder()
                            .budgeted(budget.getAmount())
                            .spent(budget.getSpent())
                            .remaining(budget.getRemainingAmount())
                            .percentage(budget.getPercentageSpent())
                            .build());
            totalBudgeted += budget.getAmount();
            totalSpent += budget.getSpent();
        }
        
        Double budgetUtilization = totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0.0;
        
        return MonthlyAnalyticsDTO.builder()
                .totalExpenses(totalExpenses)
                .totalIncome(0.0) // Can be extended
                .totalSavings(0.0) // Can be calculated
                .netBalance(0.0 - totalExpenses)
                .expensesByCategory(expensesByCategory)
                .dailyExpenses(dailyExpenses)
                .averageDailyExpense(averageDailyExpense)
                .topSpendingCategory(topSpendingCategory)
                .totalTransactions(expenses.size())
                .budgetUtilization(budgetUtilization)
                .budgetStatuses(budgetStatuses)
                .build();
    }
    
    @Transactional(readOnly = true)
    public Map<String, Object> getYearlyAnalytics(Long userId, int year) {
        LocalDate startDate = LocalDate.of(year, 1, 1);
        LocalDate endDate = LocalDate.of(year, 12, 31);
        
        List<Expense> expenses = expenseRepository.findExpensesByUserAndDateRange(userId, startDate, endDate);
        
        Map<String, Double> monthlyExpenses = new TreeMap<>();
        for (int i = 1; i <= 12; i++) {
            monthlyExpenses.put(String.format("%02d", i), 0.0);
        }
        
        expenses.forEach(expense -> {
            String month = String.format("%02d", expense.getDate().getMonthValue());
            monthlyExpenses.merge(month, expense.getAmount(), Double::sum);
        });
        
        Double totalYearlyExpense = expenses.stream().mapToDouble(Expense::getAmount).sum();
        
        Map<String, Object> result = new HashMap<>();
        result.put("year", year);
        result.put("totalExpenses", totalYearlyExpense);
        result.put("monthlyExpenses", monthlyExpenses);
        result.put("averageMonthlyExpense", totalYearlyExpense / 12);
        
        return result;
    }
}

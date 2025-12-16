package com.finance.expenseintelligence.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MonthlyAnalyticsDTO {
    private Double totalIncome;
    private Double totalExpenses;
    private Double totalSavings;
    private Double netBalance;
    private Map<String, Double> expensesByCategory;
    private Map<String, Double> dailyExpenses;
    private Double averageDailyExpense;
    private String topSpendingCategory;
    private Integer totalTransactions;
    private Double budgetUtilization;
    private Map<String, BudgetStatus> budgetStatuses;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BudgetStatus {
        private Double budgeted;
        private Double spent;
        private Double remaining;
        private Double percentage;
    }
}

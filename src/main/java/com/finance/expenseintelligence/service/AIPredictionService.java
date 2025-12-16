package com.finance.expenseintelligence.service;

import com.finance.expenseintelligence.dto.SpendingPredictionDTO;
import com.finance.expenseintelligence.model.Expense;
import com.finance.expenseintelligence.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AIPredictionService {
    
    private final ExpenseRepository expenseRepository;
    
    public SpendingPredictionDTO predictMonthlySpending(Long userId) {
        // Get last 6 months of data
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusMonths(6);
        
        List<Expense> historicalExpenses = expenseRepository.findExpensesByUserAndDateRange(userId, startDate, endDate);
        
        if (historicalExpenses.isEmpty()) {
            return SpendingPredictionDTO.builder()
                    .predictedMonthlyExpense(0.0)
                    .confidenceScore(0.0)
                    .recommendation("Not enough data for prediction. Start tracking your expenses!")
                    .insights(new HashMap<>())
                    .build();
        }
        
        // Simple moving average prediction
        Map<Integer, Double> monthlyTotals = historicalExpenses.stream()
                .collect(Collectors.groupingBy(
                        e -> e.getDate().getMonthValue(),
                        Collectors.summingDouble(Expense::getAmount)
                ));
        
        double averageMonthlyExpense = monthlyTotals.values().stream()
                .mapToDouble(Double::doubleValue)
                .average()
                .orElse(0.0);
        
        // Predict category-wise expenses
        Map<String, List<Double>> categoryMonthlyExpenses = new HashMap<>();
        historicalExpenses.forEach(expense -> {
            String category = expense.getCategory().getName();
            categoryMonthlyExpenses.computeIfAbsent(category, k -> new ArrayList<>())
                    .add(expense.getAmount());
        });
        
        Map<String, Double> predictedCategoryExpenses = categoryMonthlyExpenses.entrySet().stream()
                .collect(Collectors.toMap(
                        Map.Entry::getKey,
                        entry -> entry.getValue().stream().mapToDouble(Double::doubleValue).average().orElse(0.0)
                ));
        
        // Calculate confidence score based on data consistency
        double variance = calculateVariance(new ArrayList<>(monthlyTotals.values()));
        double confidenceScore = Math.max(0, Math.min(100, 100 - (variance / averageMonthlyExpense * 100)));
        
        // Generate insights
        Map<String, String> insights = generateInsights(historicalExpenses, averageMonthlyExpense);
        
        // Generate recommendation
        String recommendation = generateRecommendation(averageMonthlyExpense, predictedCategoryExpenses);
        
        return SpendingPredictionDTO.builder()
                .predictedMonthlyExpense(Math.round(averageMonthlyExpense * 100.0) / 100.0)
                .predictedCategoryExpenses(predictedCategoryExpenses)
                .confidenceScore(Math.round(confidenceScore * 100.0) / 100.0)
                .recommendation(recommendation)
                .insights(insights)
                .build();
    }
    
    private double calculateVariance(List<Double> values) {
        if (values.isEmpty()) return 0.0;
        
        double mean = values.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
        double variance = values.stream()
                .mapToDouble(v -> Math.pow(v - mean, 2))
                .average()
                .orElse(0.0);
        
        return Math.sqrt(variance);
    }
    
    private Map<String, String> generateInsights(List<Expense> expenses, double averageMonthlyExpense) {
        Map<String, String> insights = new HashMap<>();
        
        // Most expensive category
        Map<String, Double> categoryTotals = expenses.stream()
                .collect(Collectors.groupingBy(
                        e -> e.getCategory().getName(),
                        Collectors.summingDouble(Expense::getAmount)
                ));
        
        String topCategory = categoryTotals.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse("N/A");
        
        insights.put("topSpendingCategory", topCategory);
        insights.put("averageMonthlyExpense", String.format("$%.2f", averageMonthlyExpense));
        insights.put("totalCategories", String.valueOf(categoryTotals.size()));
        
        // Spending trend
        List<Expense> recentExpenses = expenses.stream()
                .filter(e -> e.getDate().isAfter(LocalDate.now().minusMonths(2)))
                .collect(Collectors.toList());
        
        double recentAverage = recentExpenses.stream()
                .mapToDouble(Expense::getAmount)
                .average()
                .orElse(0.0);
        
        if (recentAverage > averageMonthlyExpense * 1.1) {
            insights.put("trend", "Spending is increasing. Consider reviewing your budget.");
        } else if (recentAverage < averageMonthlyExpense * 0.9) {
            insights.put("trend", "Great! Your spending is decreasing.");
        } else {
            insights.put("trend", "Spending is stable.");
        }
        
        return insights;
    }
    
    private String generateRecommendation(double predictedExpense, Map<String, Double> categoryExpenses) {
        StringBuilder recommendation = new StringBuilder();
        recommendation.append("Based on your spending patterns, you're expected to spend $")
                .append(String.format("%.2f", predictedExpense))
                .append(" next month. ");
        
        String topCategory = categoryExpenses.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse("");
        
        if (!topCategory.isEmpty()) {
            recommendation.append("Your highest expense category is '")
                    .append(topCategory)
                    .append("'. Consider setting a budget to control spending in this area.");
        }
        
        return recommendation.toString();
    }
}

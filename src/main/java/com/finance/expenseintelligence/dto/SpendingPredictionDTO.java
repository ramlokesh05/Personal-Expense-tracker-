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
public class SpendingPredictionDTO {
    private Double predictedMonthlyExpense;
    private Map<String, Double> predictedCategoryExpenses;
    private Double confidenceScore;
    private String recommendation;
    private Map<String, String> insights;
}

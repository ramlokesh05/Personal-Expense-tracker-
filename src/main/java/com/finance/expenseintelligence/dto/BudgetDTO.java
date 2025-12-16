package com.finance.expenseintelligence.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BudgetDTO {
    private Long id;
    private Long userId;
    private Long categoryId;
    private String categoryName;
    private Double amount;
    private Double spent;
    private Double remaining;
    private Double percentageSpent;
    private String period;
    private LocalDate startDate;
    private LocalDate endDate;
    private Boolean alertEnabled;
    private Integer alertThreshold;
    private Boolean isActive;
}

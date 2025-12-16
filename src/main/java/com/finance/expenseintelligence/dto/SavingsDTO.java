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
public class SavingsDTO {
    private Long id;
    private Long userId;
    private String goalName;
    private String description;
    private Double targetAmount;
    private Double currentAmount;
    private Double remainingAmount;
    private Double progressPercentage;
    private LocalDate startDate;
    private LocalDate targetDate;
    private String status;
    private Boolean autoContribute;
    private Double monthlyContribution;
    private String icon;
    private String color;
}

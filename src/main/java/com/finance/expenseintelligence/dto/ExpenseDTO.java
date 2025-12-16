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
public class ExpenseDTO {
    private Long id;
    private Long userId;
    private Long categoryId;
    private String categoryName;
    private Double amount;
    private String description;
    private LocalDate date;
    private String paymentMethod;
    private String merchant;
    private String notes;
    private Boolean isRecurring;
    private String recurrenceFrequency;
    private String tags;
    private String receiptUrl;
}

package com.finance.expenseintelligence.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "savings")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Savings {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @Column(nullable = false)
    private String goalName;
    
    private String description;
    
    @Column(nullable = false)
    private Double targetAmount;
    
    @Column(nullable = false)
    private Double currentAmount = 0.0;
    
    @Column(nullable = false)
    private LocalDate startDate;
    
    private LocalDate targetDate;
    
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private SavingsStatus status = SavingsStatus.IN_PROGRESS;
    
    @Column(nullable = false)
    @Builder.Default
    private Boolean autoContribute = false;
    
    private Double monthlyContribution;
    
    private String icon;
    private String color;
    
    @Column(nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();
    
    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
    
    public Double getRemainingAmount() {
        return targetAmount - currentAmount;
    }
    
    public Double getProgressPercentage() {
        return (currentAmount / targetAmount) * 100;
    }
    
    public enum SavingsStatus {
        IN_PROGRESS, COMPLETED, PAUSED, CANCELLED
    }
}

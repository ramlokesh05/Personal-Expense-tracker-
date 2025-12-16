package com.finance.expenseintelligence.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "bill_reminders")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BillReminder {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @Column(nullable = false)
    private String billName;
    
    private String description;
    
    @Column(nullable = false)
    private Double amount;
    
    @Column(nullable = false)
    private LocalDate dueDate;
    
    @Enumerated(EnumType.STRING)
    private ReminderFrequency frequency = ReminderFrequency.MONTHLY;
    
    @Column(nullable = false)
    @Builder.Default
    private Boolean isPaid = false;
    
    private LocalDate paidDate;
    
    @Column(nullable = false)
    @Builder.Default
    private Boolean emailReminder = true;
    
    @Column(nullable = false)
    @Builder.Default
    private Integer reminderDaysBefore = 3;
    
    @Column(nullable = false)
    @Builder.Default
    private Boolean isActive = true;
    
    private String category;
    private String vendor;
    
    @Column(nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();
    
    private LocalDateTime lastReminderSent;
    
    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
    
    public boolean shouldSendReminder() {
        if (!isActive || isPaid || !emailReminder) {
            return false;
        }
        
        LocalDate reminderDate = dueDate.minusDays(reminderDaysBefore);
        LocalDate today = LocalDate.now();
        
        if (today.equals(reminderDate) || (today.isAfter(reminderDate) && today.isBefore(dueDate))) {
            if (lastReminderSent == null || !lastReminderSent.toLocalDate().equals(today)) {
                return true;
            }
        }
        
        return false;
    }
    
    public enum ReminderFrequency {
        ONE_TIME, WEEKLY, MONTHLY, QUARTERLY, YEARLY
    }
}

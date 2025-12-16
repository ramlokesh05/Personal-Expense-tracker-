package com.finance.expenseintelligence.repository;

import com.finance.expenseintelligence.model.BillReminder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BillReminderRepository extends JpaRepository<BillReminder, Long> {
    List<BillReminder> findByUserId(Long userId);
    
    List<BillReminder> findByUserIdAndIsActiveTrue(Long userId);
    
    List<BillReminder> findByUserIdAndIsPaidFalse(Long userId);
    
    @Query("SELECT b FROM BillReminder b WHERE b.isActive = true AND b.isPaid = false AND b.dueDate >= :startDate AND b.dueDate <= :endDate")
    List<BillReminder> findUpcomingBills(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
    
    @Query("SELECT b FROM BillReminder b WHERE b.isActive = true AND b.isPaid = false AND b.emailReminder = true")
    List<BillReminder> findBillsNeedingReminders();
}

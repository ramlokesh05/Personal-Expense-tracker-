package com.finance.expenseintelligence.service;

import com.finance.expenseintelligence.model.BillReminder;
import com.finance.expenseintelligence.repository.BillReminderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {
    
    private final JavaMailSender mailSender;
    private final BillReminderRepository billReminderRepository;
    
    public void sendEmail(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            message.setFrom("noreply@financeapp.com");
            
            mailSender.send(message);
            log.info("Email sent successfully to: {}", to);
        } catch (Exception e) {
            log.error("Failed to send email to: {}", to, e);
        }
    }
    
    @Scheduled(cron = "${app.scheduler.bill-reminder-cron}")
    @Transactional
    public void sendBillReminders() {
        log.info("Running scheduled bill reminder task");
        
        List<BillReminder> reminders = billReminderRepository.findBillsNeedingReminders();
        
        for (BillReminder reminder : reminders) {
            if (reminder.shouldSendReminder() && reminder.getUser().getEmailNotifications()) {
                String subject = "Bill Reminder: " + reminder.getBillName();
                String body = buildReminderEmail(reminder);
                
                sendEmail(reminder.getUser().getEmail(), subject, body);
                
                reminder.setLastReminderSent(LocalDateTime.now());
                billReminderRepository.save(reminder);
            }
        }
        
        log.info("Completed bill reminder task. Sent {} reminders", reminders.size());
    }
    
    private String buildReminderEmail(BillReminder reminder) {
        return String.format("""
                Hello %s,
                
                This is a reminder that your bill "%s" is due on %s.
                
                Amount: $%.2f
                %s
                
                Please make sure to pay on time to avoid late fees.
                
                Best regards,
                Finance Intelligence System
                """,
                reminder.getUser().getFirstName() != null ? reminder.getUser().getFirstName() : reminder.getUser().getUsername(),
                reminder.getBillName(),
                reminder.getDueDate(),
                reminder.getAmount(),
                reminder.getDescription() != null ? "Description: " + reminder.getDescription() : ""
        );
    }
    
    public void sendBudgetAlert(String email, String categoryName, double percentage) {
        String subject = "Budget Alert: " + categoryName;
        String body = String.format("""
                Hello,
                
                Your budget for category "%s" has reached %.1f%% of the allocated amount.
                
                Please review your spending to stay within budget.
                
                Best regards,
                Finance Intelligence System
                """,
                categoryName,
                percentage
        );
        
        sendEmail(email, subject, body);
    }
}

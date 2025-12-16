package com.finance.expenseintelligence.controller;

import com.finance.expenseintelligence.dto.SavingsDTO;
import com.finance.expenseintelligence.model.Savings;
import com.finance.expenseintelligence.model.User;
import com.finance.expenseintelligence.repository.SavingsRepository;
import com.finance.expenseintelligence.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/savings")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class SavingsController {
    
    private final SavingsRepository savingsRepository;
    private final UserRepository userRepository;
    
    @GetMapping
    public ResponseEntity<List<SavingsDTO>> getAllSavings(Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        List<Savings> savingsList = savingsRepository.findByUserId(user.getId());
        List<SavingsDTO> savingsDTOs = savingsList.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(savingsDTOs);
    }
    
    @PostMapping
    public ResponseEntity<SavingsDTO> createSavings(@RequestBody SavingsDTO savingsDTO, Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Savings savings = Savings.builder()
                .goalName(savingsDTO.getGoalName())
                .targetAmount(savingsDTO.getTargetAmount())
                .currentAmount(savingsDTO.getCurrentAmount() != null ? savingsDTO.getCurrentAmount() : 0.0)
                .startDate(savingsDTO.getStartDate())
                .targetDate(savingsDTO.getTargetDate())
                .monthlyContribution(savingsDTO.getMonthlyContribution())
                .autoContribute(savingsDTO.getAutoContribute())
                .status(savingsDTO.getStatus() != null ? Savings.SavingsStatus.valueOf(savingsDTO.getStatus()) : Savings.SavingsStatus.IN_PROGRESS)
                .description(savingsDTO.getDescription())
                .icon(savingsDTO.getIcon())
                .color(savingsDTO.getColor())
                .user(user)
                .build();
        
        Savings savedSavings = savingsRepository.save(savings);
        return ResponseEntity.ok(convertToDTO(savedSavings));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<SavingsDTO> updateSavings(@PathVariable Long id, @RequestBody SavingsDTO savingsDTO, Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Savings savings = savingsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Savings goal not found"));
        
        if (!savings.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).build();
        }
        
        savings.setGoalName(savingsDTO.getGoalName());
        savings.setTargetAmount(savingsDTO.getTargetAmount());
        savings.setCurrentAmount(savingsDTO.getCurrentAmount());
        savings.setStartDate(savingsDTO.getStartDate());
        savings.setTargetDate(savingsDTO.getTargetDate());
        savings.setMonthlyContribution(savingsDTO.getMonthlyContribution());
        savings.setAutoContribute(savingsDTO.getAutoContribute());
        savings.setStatus(Savings.SavingsStatus.valueOf(savingsDTO.getStatus()));
        savings.setDescription(savingsDTO.getDescription());
        savings.setIcon(savingsDTO.getIcon());
        savings.setColor(savingsDTO.getColor());
        
        Savings updatedSavings = savingsRepository.save(savings);
        return ResponseEntity.ok(convertToDTO(updatedSavings));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSavings(@PathVariable Long id, Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Savings savings = savingsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Savings goal not found"));
        
        if (!savings.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).build();
        }
        
        savingsRepository.delete(savings);
        return ResponseEntity.ok().build();
    }
    
    @PutMapping("/{id}/contribute")
    public ResponseEntity<SavingsDTO> contribute(@PathVariable Long id, @RequestBody Double amount, Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Savings savings = savingsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Savings goal not found"));
        
        if (!savings.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).build();
        }
        
        savings.setCurrentAmount(savings.getCurrentAmount() + amount);
        
        if (savings.getCurrentAmount() >= savings.getTargetAmount()) {
            savings.setStatus(Savings.SavingsStatus.COMPLETED);
        }
        
        Savings updatedSavings = savingsRepository.save(savings);
        return ResponseEntity.ok(convertToDTO(updatedSavings));
    }
    
    private SavingsDTO convertToDTO(Savings savings) {
        double progress = (savings.getCurrentAmount() / savings.getTargetAmount()) * 100;
        
        return SavingsDTO.builder()
                .id(savings.getId())
                .goalName(savings.getGoalName())
                .targetAmount(savings.getTargetAmount())
                .currentAmount(savings.getCurrentAmount())
                .startDate(savings.getStartDate())
                .targetDate(savings.getTargetDate())
                .monthlyContribution(savings.getMonthlyContribution())
                .autoContribute(savings.getAutoContribute())
                .status(savings.getStatus().name())
                .description(savings.getDescription())
                .icon(savings.getIcon())
                .color(savings.getColor())
                .progressPercentage(progress)
                .build();
    }
}

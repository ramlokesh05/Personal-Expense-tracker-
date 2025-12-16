package com.finance.expenseintelligence.controller;

import com.finance.expenseintelligence.dto.SpendingPredictionDTO;
import com.finance.expenseintelligence.service.AIPredictionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/predictions")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PredictionController {
    
    private final AIPredictionService predictionService;
    
    @GetMapping("/spending/{userId}")
    public ResponseEntity<SpendingPredictionDTO> getPredictedSpending(@PathVariable Long userId) {
        SpendingPredictionDTO prediction = predictionService.predictMonthlySpending(userId);
        return ResponseEntity.ok(prediction);
    }
}

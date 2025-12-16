package com.finance.expenseintelligence.controller;

import com.finance.expenseintelligence.dto.MonthlyAnalyticsDTO;
import com.finance.expenseintelligence.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AnalyticsController {
    
    private final AnalyticsService analyticsService;
    
    @GetMapping("/monthly/{userId}")
    public ResponseEntity<MonthlyAnalyticsDTO> getMonthlyAnalytics(
            @PathVariable Long userId,
            @RequestParam int year,
            @RequestParam int month) {
        MonthlyAnalyticsDTO analytics = analyticsService.getMonthlyAnalytics(userId, year, month);
        return ResponseEntity.ok(analytics);
    }
    
    @GetMapping("/yearly/{userId}")
    public ResponseEntity<Map<String, Object>> getYearlyAnalytics(
            @PathVariable Long userId,
            @RequestParam int year) {
        Map<String, Object> analytics = analyticsService.getYearlyAnalytics(userId, year);
        return ResponseEntity.ok(analytics);
    }
}

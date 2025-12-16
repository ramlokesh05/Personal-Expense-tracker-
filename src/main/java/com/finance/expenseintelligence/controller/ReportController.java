package com.finance.expenseintelligence.controller;

import com.finance.expenseintelligence.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ReportController {
    
    private final ReportService reportService;
    
    @GetMapping("/pdf/{userId}")
    public ResponseEntity<byte[]> downloadPDFReport(
            @PathVariable Long userId,
            @RequestParam int year,
            @RequestParam int month) {
        
        byte[] pdfContent = reportService.generatePDFReport(userId, year, month);
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", 
                String.format("expense_report_%d_%d.pdf", year, month));
        
        return ResponseEntity.ok()
                .headers(headers)
                .body(pdfContent);
    }
    
    @GetMapping("/excel/{userId}")
    public ResponseEntity<byte[]> downloadExcelReport(
            @PathVariable Long userId,
            @RequestParam int year,
            @RequestParam int month) {
        
        byte[] excelContent = reportService.generateExcelReport(userId, year, month);
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
        headers.setContentDispositionFormData("attachment", 
                String.format("expense_report_%d_%d.xlsx", year, month));
        
        return ResponseEntity.ok()
                .headers(headers)
                .body(excelContent);
    }
}

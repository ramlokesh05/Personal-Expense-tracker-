package com.finance.expenseintelligence.exception;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {
    
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> handleDataIntegrityViolation(DataIntegrityViolationException ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        
        String message = ex.getMessage();
        String userFriendlyMessage = "Database constraint violation";
        
        if (message != null) {
            if (message.contains("NULL not allowed for column \"CREATED_AT\"")) {
                userFriendlyMessage = "System error: Created date is missing. Please contact support.";
            } else if (message.contains("NULL not allowed")) {
                String columnName = extractColumnName(message);
                userFriendlyMessage = "Required field is missing: " + columnName;
            } else if (message.contains("Unique index or primary key violation")) {
                userFriendlyMessage = "This record already exists";
            } else if (message.contains("constraint")) {
                userFriendlyMessage = "Data validation failed: " + extractConstraintInfo(message);
            }
        }
        
        errorResponse.put("message", userFriendlyMessage);
        errorResponse.put("error", "Data Integrity Violation");
        errorResponse.put("details", ex.getMostSpecificCause().getMessage());
        
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
    }
    
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, Object>> handleRuntimeException(RuntimeException ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("message", ex.getMessage());
        errorResponse.put("error", "Bad Request");
        
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
    }
    
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneralException(Exception ex) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("message", "An unexpected error occurred: " + ex.getMessage());
        errorResponse.put("error", "Internal Server Error");
        
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
    }
    
    private String extractColumnName(String message) {
        if (message.contains("column \"")) {
            int start = message.indexOf("column \"") + 8;
            int end = message.indexOf("\"", start);
            if (end > start) {
                return message.substring(start, end).toLowerCase().replace("_", " ");
            }
        }
        return "unknown";
    }
    
    private String extractConstraintInfo(String message) {
        if (message.length() > 100) {
            return message.substring(0, 97) + "...";
        }
        return message;
    }
}

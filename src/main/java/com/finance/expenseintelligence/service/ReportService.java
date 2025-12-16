package com.finance.expenseintelligence.service;

import com.finance.expenseintelligence.dto.MonthlyAnalyticsDTO;
import com.finance.expenseintelligence.model.Expense;
import com.finance.expenseintelligence.repository.ExpenseRepository;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ReportService {
    
    private final ExpenseRepository expenseRepository;
    private final AnalyticsService analyticsService;
    
    public byte[] generatePDFReport(Long userId, int year, int month) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            PdfWriter writer = new PdfWriter(baos);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf);
            
            // Title
            document.add(new Paragraph("Monthly Expense Report")
                    .setFontSize(20)
                    .setBold());
            
            document.add(new Paragraph(String.format("Period: %s %d", 
                    LocalDate.of(year, month, 1).getMonth(), year))
                    .setFontSize(14));
            
            document.add(new Paragraph("\n"));
            
            // Get analytics data
            MonthlyAnalyticsDTO analytics = analyticsService.getMonthlyAnalytics(userId, year, month);
            
            // Summary section
            document.add(new Paragraph("Summary").setBold().setFontSize(16));
            document.add(new Paragraph(String.format("Total Expenses: $%.2f", analytics.getTotalExpenses())));
            document.add(new Paragraph(String.format("Average Daily Expense: $%.2f", analytics.getAverageDailyExpense())));
            document.add(new Paragraph(String.format("Total Transactions: %d", analytics.getTotalTransactions())));
            document.add(new Paragraph(String.format("Top Spending Category: %s", analytics.getTopSpendingCategory())));
            
            document.add(new Paragraph("\n"));
            
            // Category breakdown
            document.add(new Paragraph("Expenses by Category").setBold().setFontSize(16));
            
            float[] columnWidths = {3, 2};
            Table table = new Table(columnWidths);
            table.addHeaderCell("Category");
            table.addHeaderCell("Amount");
            
            analytics.getExpensesByCategory().forEach((category, amount) -> {
                table.addCell(category);
                table.addCell(String.format("$%.2f", amount));
            });
            
            document.add(table);
            
            // Expense list
            document.add(new Paragraph("\n"));
            document.add(new Paragraph("Detailed Expenses").setBold().setFontSize(16));
            
            LocalDate startDate = LocalDate.of(year, month, 1);
            LocalDate endDate = startDate.plusMonths(1).minusDays(1);
            List<Expense> expenses = expenseRepository.findExpensesByUserAndDateRange(userId, startDate, endDate);
            
            float[] detailColumns = {2, 3, 2, 2};
            Table detailTable = new Table(detailColumns);
            detailTable.addHeaderCell("Date");
            detailTable.addHeaderCell("Description");
            detailTable.addHeaderCell("Category");
            detailTable.addHeaderCell("Amount");
            
            expenses.forEach(expense -> {
                detailTable.addCell(expense.getDate().format(DateTimeFormatter.ISO_DATE));
                detailTable.addCell(expense.getDescription());
                detailTable.addCell(expense.getCategory().getName());
                detailTable.addCell(String.format("$%.2f", expense.getAmount()));
            });
            
            document.add(detailTable);
            
            document.close();
            
            return baos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Error generating PDF report", e);
        }
    }
    
    public byte[] generateExcelReport(Long userId, int year, int month) {
        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            
            Sheet sheet = workbook.createSheet("Expense Report");
            
            // Create styles
            CellStyle headerStyle = workbook.createCellStyle();
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);
            
            // Title row
            Row titleRow = sheet.createRow(0);
            Cell titleCell = titleRow.createCell(0);
            titleCell.setCellValue("Monthly Expense Report - " + month + "/" + year);
            titleCell.setCellStyle(headerStyle);
            
            // Get data
            LocalDate startDate = LocalDate.of(year, month, 1);
            LocalDate endDate = startDate.plusMonths(1).minusDays(1);
            List<Expense> expenses = expenseRepository.findExpensesByUserAndDateRange(userId, startDate, endDate);
            
            // Analytics summary
            MonthlyAnalyticsDTO analytics = analyticsService.getMonthlyAnalytics(userId, year, month);
            
            int rowNum = 2;
            Row summaryLabelRow = sheet.createRow(rowNum++);
            summaryLabelRow.createCell(0).setCellValue("Total Expenses:");
            summaryLabelRow.createCell(1).setCellValue(analytics.getTotalExpenses());
            
            Row avgRow = sheet.createRow(rowNum++);
            avgRow.createCell(0).setCellValue("Average Daily:");
            avgRow.createCell(1).setCellValue(analytics.getAverageDailyExpense());
            
            rowNum += 2;
            
            // Header row for expenses
            Row headerRow = sheet.createRow(rowNum++);
            String[] headers = {"Date", "Description", "Category", "Amount", "Payment Method", "Merchant"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }
            
            // Data rows
            for (Expense expense : expenses) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(expense.getDate().toString());
                row.createCell(1).setCellValue(expense.getDescription());
                row.createCell(2).setCellValue(expense.getCategory().getName());
                row.createCell(3).setCellValue(expense.getAmount());
                row.createCell(4).setCellValue(expense.getPaymentMethod().name());
                row.createCell(5).setCellValue(expense.getMerchant() != null ? expense.getMerchant() : "");
            }
            
            // Auto-size columns
            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }
            
            // Category summary sheet
            Sheet categorySheet = workbook.createSheet("Category Summary");
            Row catHeaderRow = categorySheet.createRow(0);
            catHeaderRow.createCell(0).setCellValue("Category");
            catHeaderRow.createCell(1).setCellValue("Total Amount");
            catHeaderRow.getCell(0).setCellStyle(headerStyle);
            catHeaderRow.getCell(1).setCellStyle(headerStyle);
            
            int catRowNum = 1;
            for (Map.Entry<String, Double> entry : analytics.getExpensesByCategory().entrySet()) {
                Row row = categorySheet.createRow(catRowNum++);
                row.createCell(0).setCellValue(entry.getKey());
                row.createCell(1).setCellValue(entry.getValue());
            }
            
            categorySheet.autoSizeColumn(0);
            categorySheet.autoSizeColumn(1);
            
            workbook.write(baos);
            return baos.toByteArray();
            
        } catch (Exception e) {
            throw new RuntimeException("Error generating Excel report", e);
        }
    }
}

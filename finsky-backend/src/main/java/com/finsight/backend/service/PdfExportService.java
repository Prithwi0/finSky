package com.finsight.backend.service;

import com.finsight.backend.model.Budget;
import com.finsight.backend.model.Transaction;
import com.finsight.backend.model.TransactionType;
import com.finsight.backend.model.User;
import com.finsight.backend.repository.BudgetRepository;
import com.finsight.backend.repository.TransactionRepository;
import com.finsight.backend.repository.UserRepository;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.properties.TextAlignment;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PdfExportService {

    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final BudgetRepository budgetRepository;

    public byte[] generateMonthlyReport(Long userId, String monthStr) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        
        YearMonth currentMonth = YearMonth.parse(monthStr);
        LocalDateTime start = currentMonth.atDay(1).atStartOfDay();
        LocalDateTime end = currentMonth.atEndOfMonth().atTime(23, 59, 59);

        List<Transaction> transactions = transactionRepository.findByUserIdAndDateBetween(userId, start, end);
        List<Budget> budgets = budgetRepository.findByUserIdAndMonthAndYear(userId, currentMonth.getMonthValue(), currentMonth.getYear());

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        PdfWriter writer = new PdfWriter(baos);
        PdfDocument pdf = new PdfDocument(writer);
        Document document = new Document(pdf);

        // Header
        document.add(new Paragraph("FinSight - Monthly Report")
                .setBold().setFontSize(20).setTextAlignment(TextAlignment.CENTER));
        document.add(new Paragraph("Month: " + monthStr + " | User: " + user.getFullName())
                .setTextAlignment(TextAlignment.CENTER).setMarginBottom(20));

        // Calculate Summary
        BigDecimal totalSpent = transactions.stream()
                .filter(t -> t.getType() == TransactionType.DEBIT)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalBudget = budgets.stream()
                .map(Budget::getMonthlyLimit)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal remaining = totalBudget.subtract(totalSpent);

        BigDecimal largestExpense = transactions.stream()
                .filter(t -> t.getType() == TransactionType.DEBIT)
                .map(Transaction::getAmount)
                .max(BigDecimal::compareTo)
                .orElse(BigDecimal.ZERO);

        // Section 1: Summary
        document.add(new Paragraph("1. Summary").setBold().setFontSize(14));
        document.add(new Paragraph("Total Spent: Rs. " + totalSpent));
        document.add(new Paragraph("Total Budget: Rs. " + totalBudget));
        document.add(new Paragraph("Remaining: Rs. " + remaining));
        document.add(new Paragraph("Largest Expense: Rs. " + largestExpense).setMarginBottom(20));

        // Section 2: Spending by category
        document.add(new Paragraph("2. Spending by Category").setBold().setFontSize(14));
        Table catTable = new Table(new float[]{3, 2, 2, 2, 2});
        catTable.useAllAvailableWidth();
        catTable.addHeaderCell(new Cell().add(new Paragraph("Category").setBold()));
        catTable.addHeaderCell(new Cell().add(new Paragraph("Budget").setBold()));
        catTable.addHeaderCell(new Cell().add(new Paragraph("Spent").setBold()));
        catTable.addHeaderCell(new Cell().add(new Paragraph("Remaining").setBold()));
        catTable.addHeaderCell(new Cell().add(new Paragraph("Status").setBold()));

        Map<String, BigDecimal> categorySpend = transactions.stream()
                .filter(t -> t.getType() == TransactionType.DEBIT)
                .collect(Collectors.groupingBy(
                        Transaction::getCategory,
                        Collectors.reducing(BigDecimal.ZERO, Transaction::getAmount, BigDecimal::add)
                ));

        for (Budget b : budgets) {
            BigDecimal spent = categorySpend.getOrDefault(b.getCategory(), BigDecimal.ZERO);
            BigDecimal rem = b.getMonthlyLimit().subtract(spent);
            String status = rem.compareTo(BigDecimal.ZERO) < 0 ? "Exceeded" : "OK";

            catTable.addCell(new Cell().add(new Paragraph(b.getCategory())));
            catTable.addCell(new Cell().add(new Paragraph("Rs. " + b.getMonthlyLimit())));
            catTable.addCell(new Cell().add(new Paragraph("Rs. " + spent)));
            catTable.addCell(new Cell().add(new Paragraph("Rs. " + rem)));
            catTable.addCell(new Cell().add(new Paragraph(status)));
        }
        document.add(catTable.setMarginBottom(20));

        // Section 3: All transactions
        document.add(new Paragraph("3. All Transactions (" + monthStr + ")").setBold().setFontSize(14));
        Table txnTable = new Table(new float[]{2, 3, 2, 2, 2});
        txnTable.useAllAvailableWidth();
        txnTable.addHeaderCell(new Cell().add(new Paragraph("Date").setBold()));
        txnTable.addHeaderCell(new Cell().add(new Paragraph("Merchant").setBold()));
        txnTable.addHeaderCell(new Cell().add(new Paragraph("Category").setBold()));
        txnTable.addHeaderCell(new Cell().add(new Paragraph("Payment Mode").setBold()));
        txnTable.addHeaderCell(new Cell().add(new Paragraph("Amount").setBold()));

        DateTimeFormatter dtf = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        for (Transaction t : transactions) {
            txnTable.addCell(new Cell().add(new Paragraph(t.getDate().format(dtf))));
            txnTable.addCell(new Cell().add(new Paragraph(t.getMerchantName())));
            txnTable.addCell(new Cell().add(new Paragraph(t.getCategory())));
            txnTable.addCell(new Cell().add(new Paragraph(t.getPaymentMode() != null ? t.getPaymentMode().name() : "")));
            String prefix = t.getType() == TransactionType.CREDIT ? "+" : "-";
            txnTable.addCell(new Cell().add(new Paragraph(prefix + "Rs. " + t.getAmount())));
        }
        document.add(txnTable.setMarginBottom(20));

        // Footer
        document.add(new Paragraph("Generated by FinSight | " + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")))
                .setFontSize(10).setTextAlignment(TextAlignment.CENTER));

        document.close();
        return baos.toByteArray();
    }
}

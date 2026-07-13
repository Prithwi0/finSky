package com.finsight.backend.service;

import com.finsight.backend.model.Budget;
import com.finsight.backend.model.Transaction;
import com.finsight.backend.model.TransactionType;
import com.finsight.backend.repository.BudgetRepository;
import com.finsight.backend.repository.TransactionRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Slf4j
public class GeminiService {

    private final String apiKey;
    private final String apiUrl;
    private final TransactionRepository transactionRepository;
    private final BudgetRepository budgetRepository;
    private final RestTemplate restTemplate;

    public GeminiService(
            @Value("${gemini.api.key}") String apiKey,
            @Value("${gemini.api.url}") String apiUrl,
            TransactionRepository transactionRepository,
            BudgetRepository budgetRepository) {
        this.apiKey = apiKey;
        this.apiUrl = apiUrl;
        this.transactionRepository = transactionRepository;
        this.budgetRepository = budgetRepository;
        this.restTemplate = new RestTemplate();
    }

    @SuppressWarnings("unchecked")
    public String getChatReply(Long userId, String userMessage, List<Map<String, String>> conversationHistory) {
        String context = buildFinancialContext(userId);

        String systemPrompt = "You are FinSight, a personal finance assistant for Indian users. " +
                "Use ₹ for currency. Be concise and helpful. " +
                "Here is the user's financial data:\n" + context;

        Map<String, Object> requestBody = new LinkedHashMap<>();
        requestBody.put("system_instruction", Map.of("parts", List.of(Map.of("text", systemPrompt))));

        List<Map<String, Object>> contents = new ArrayList<>();
        if (conversationHistory != null) {
            for (Map<String, String> msg : conversationHistory) {
                contents.add(Map.of(
                        "role", msg.get("role"),
                        "parts", List.of(Map.of("text", msg.get("text")))
                ));
            }
        }
        contents.add(Map.of(
                "role", "user",
                "parts", List.of(Map.of("text", userMessage))
        ));

        requestBody.put("contents", contents);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        String requestUrl = apiUrl + "?key=" + apiKey;

        try {
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            ResponseEntity<Map> response = restTemplate.exchange(
                    requestUrl, HttpMethod.POST, entity, Map.class);

            if (response.getBody() != null) {
                List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.getBody().get("candidates");
                if (candidates != null && !candidates.isEmpty()) {
                    Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
                    if (content != null) {
                        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
                        if (parts != null && !parts.isEmpty()) {
                            return (String) parts.get(0).get("text");
                        }
                    }
                }
            }
            return "I'm having trouble processing your request right now. Please try again.";
        } catch (Exception e) {
            log.error("Error calling Gemini API: {}", e.getMessage());
            return "I'm sorry, I'm unable to connect to my AI service right now. Please try again later.";
        }
    }

    private String buildFinancialContext(Long userId) {
        YearMonth currentMonth = YearMonth.now();
        LocalDateTime start = currentMonth.atDay(1).atStartOfDay();
        LocalDateTime end = currentMonth.atEndOfMonth().atTime(23, 59, 59);

        List<Transaction> transactions = transactionRepository
                .findByUserIdAndDateBetween(userId, start, end);

        List<Budget> budgets = budgetRepository
                .findByUserIdAndMonthAndYear(userId, currentMonth.getMonthValue(), currentMonth.getYear());

        StringBuilder sb = new StringBuilder();
        sb.append("=== Current Month Transactions (").append(currentMonth).append(") ===\n");

        // Summarize by category
        Map<String, BigDecimal> categorySpend = transactions.stream()
                .filter(t -> t.getType() == TransactionType.DEBIT)
                .collect(Collectors.groupingBy(
                        Transaction::getCategory,
                        Collectors.reducing(BigDecimal.ZERO, Transaction::getAmount, BigDecimal::add)
                ));

        BigDecimal totalSpent = categorySpend.values().stream()
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        sb.append("Total Spent: ₹").append(totalSpent).append("\n\n");

        sb.append("Spending by Category:\n");
        categorySpend.forEach((cat, amt) ->
                sb.append("  - ").append(cat).append(": ₹").append(amt).append("\n"));

        // Top merchants
        sb.append("\nTop Merchants:\n");
        transactions.stream()
                .filter(t -> t.getType() == TransactionType.DEBIT)
                .collect(Collectors.groupingBy(
                        Transaction::getMerchantName,
                        Collectors.reducing(BigDecimal.ZERO, Transaction::getAmount, BigDecimal::add)
                ))
                .entrySet().stream()
                .sorted(Map.Entry.<String, BigDecimal>comparingByValue().reversed())
                .limit(5)
                .forEach(e -> sb.append("  - ").append(e.getKey())
                        .append(": ₹").append(e.getValue()).append("\n"));

        // Budgets
        if (!budgets.isEmpty()) {
            sb.append("\nBudgets:\n");
            budgets.forEach(b -> {
                BigDecimal spent = categorySpend.getOrDefault(b.getCategory(), BigDecimal.ZERO);
                sb.append("  - ").append(b.getCategory())
                        .append(": Limit ₹").append(b.getMonthlyLimit())
                        .append(", Spent ₹").append(spent)
                        .append(spent.compareTo(b.getMonthlyLimit()) > 0 ? " OVER BUDGET" : "")
                        .append("\n");
            });
        }

        return sb.toString();
    }
}

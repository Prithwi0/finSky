package com.finsight.backend.service;


import com.finsight.backend.exception.ResourceNotFoundException;
import com.finsight.backend.model.*;
import com.finsight.backend.repository.BudgetRepository;
import com.finsight.backend.repository.TransactionRepository;
import com.finsight.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final BudgetRepository budgetRepository;
    private final UserRepository userRepository;

    // Realistic Indian merchant data for mock generation
    private static final Map<String, List<String>> CATEGORY_MERCHANTS = Map.of(
            "Food", List.of("Swiggy", "Zomato", "Domino's", "McDonald's", "Haldiram's"),
            "Groceries", List.of("Big Basket", "Blinkit", "DMart", "Reliance Fresh", "JioMart"),
            "Transport", List.of("Uber", "Ola", "Rapido", "Delhi Metro", "Indian Railways"),
            "Shopping", List.of("Amazon", "Flipkart", "Myntra", "Ajio", "Croma"),
            "Bills", List.of("Tata Power", "Airtel", "Jio Recharge", "BSNL", "Electricity Board"),
            "Entertainment", List.of("Netflix", "Spotify", "BookMyShow", "Hotstar", "PVR Cinemas")
    );

    private static final Map<String, BigDecimal[]> CATEGORY_AMOUNT_RANGES = Map.of(
            "Food", new BigDecimal[]{new BigDecimal("99"), new BigDecimal("850")},
            "Groceries", new BigDecimal[]{new BigDecimal("200"), new BigDecimal("3500")},
            "Transport", new BigDecimal[]{new BigDecimal("30"), new BigDecimal("2500")},
            "Shopping", new BigDecimal[]{new BigDecimal("299"), new BigDecimal("8999")},
            "Bills", new BigDecimal[]{new BigDecimal("199"), new BigDecimal("5000")},
            "Entertainment", new BigDecimal[]{new BigDecimal("99"), new BigDecimal("1500")}
    );

    /**
     * Generates 15-20 realistic mock transactions for the given user and linked account.
     * Includes Indian merchants across categories with mixed payment modes.
     */
    public int generateMockTransactions(Long userId, LinkedAccount account) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Random random = new Random();
        List<Transaction> transactions = new ArrayList<>();
        int count = 15 + random.nextInt(6); // 15-20 transactions

        LocalDateTime now = LocalDateTime.now();
        List<String> categories = new ArrayList<>(CATEGORY_MERCHANTS.keySet());
        PaymentMode[] modes = PaymentMode.values();

        for (int i = 0; i < count; i++) {
            String category = categories.get(random.nextInt(categories.size()));
            List<String> merchants = CATEGORY_MERCHANTS.get(category);
            String merchant = merchants.get(random.nextInt(merchants.size()));
            BigDecimal[] range = CATEGORY_AMOUNT_RANGES.get(category);

            BigDecimal amount = range[0].add(
                    new BigDecimal(random.nextDouble()).multiply(range[1].subtract(range[0]))
            ).setScale(2, RoundingMode.HALF_UP);

            // Spread transactions across the current month
            int dayOffset = random.nextInt(Math.max(1, now.getDayOfMonth()));
            LocalDateTime txnDate = now.minusDays(dayOffset)
                    .withHour(random.nextInt(14) + 8) // 8 AM to 10 PM
                    .withMinute(random.nextInt(60));

            PaymentMode mode;
            if (category.equals("Bills")) {
                mode = PaymentMode.AUTO_DEBIT;
            } else if (category.equals("Transport") && random.nextBoolean()) {
                mode = PaymentMode.UPI;
            } else {
                mode = modes[random.nextInt(modes.length)];
            }

            Transaction txn = Transaction.builder()
                    .user(user)
                    .linkedAccount(account)
                    .date(txnDate)
                    .merchantName(merchant)
                    .category(category)
                    .paymentMode(mode)
                    .amount(amount)
                    .type(TransactionType.DEBIT)
                    .build();

            transactions.add(txn);
        }

        // Add a salary credit transaction
        Transaction salary = Transaction.builder()
                .user(user)
                .linkedAccount(account)
                .date(now.withDayOfMonth(1).withHour(9).withMinute(0))
                .merchantName("Employer - Salary")
                .category("Income")
                .paymentMode(PaymentMode.NEFT)
                .amount(new BigDecimal("75000.00"))
                .type(TransactionType.CREDIT)
                .build();
        transactions.add(salary);

        transactionRepository.saveAll(transactions);
        return transactions.size();
    }



    public Page<Transaction> getTransactions(
            Long userId, String filter, String search,
            LocalDateTime startDate, LocalDateTime endDate,
            int page, int size) {
        PaymentMode paymentMode = null;
        if (filter != null && !filter.isEmpty() && !filter.equalsIgnoreCase("All")) {
            try {
                paymentMode = PaymentMode.valueOf(filter.toUpperCase());
            } catch (IllegalArgumentException ignored) {
            }
        }
        
        final PaymentMode finalPaymentMode = paymentMode;

        org.springframework.data.jpa.domain.Specification<Transaction> spec = (root, query, cb) -> {
            List<jakarta.persistence.criteria.Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("user").get("id"), userId));

            if (finalPaymentMode != null) {
                predicates.add(cb.equal(root.get("paymentMode"), finalPaymentMode));
            }
            if (startDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("date"), startDate));
            }
            if (endDate != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("date"), endDate));
            }
            if (search != null && !search.trim().isEmpty()) {
                String searchPattern = "%" + search.toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("merchantName")), searchPattern),
                        cb.like(cb.lower(root.get("category")), searchPattern)
                ));
            }

            return cb.and(predicates.toArray(new jakarta.persistence.criteria.Predicate[0]));
        };

        return transactionRepository.findAll(
                spec,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "date"))
        );
    }

    public Transaction getTransactionById(Long userId, Long id) {
        Transaction txn = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
        if (!txn.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Transaction not found");
        }
        return txn;
    }
}

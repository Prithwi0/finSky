package com.finsight.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(
    name = "budgets",
    uniqueConstraints = {
        @UniqueConstraint(columnNames = {"user_id", "category", "month", "`year`"})
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Budget {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private User user;

    @Column(nullable = false)
    private String category;

    @Column(name = "monthly_limit", nullable = false, precision = 12, scale = 2)
    private BigDecimal monthlyLimit;

    @Column(name = "month", nullable = false)
    private int month;

    // Escaping year in column mapping if needed, but in spring/hibernate 'year' might be a reserved word in SQL, 
    // so using `year` backticks or mapping to `budget_year`. Let's use backticks or rename column to budget_year.
    // The prompt says "year", so we can use backticks or budget_year. Let's map to column budget_year to avoid SQL keywords issues,
    // or use `name = "budget_year"` in @Column. Let's name it budget_year in DB but keep variable as year.
    @Column(name = "budget_year", nullable = false)
    private int year;
}

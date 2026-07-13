package com.finsight.backend.dto;

import lombok.*;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CategoryBreakdown {
    private String category;
    private BigDecimal amount;
    private double percentage;
}

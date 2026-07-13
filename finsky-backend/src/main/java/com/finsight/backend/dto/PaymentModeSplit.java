package com.finsight.backend.dto;

import lombok.*;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentModeSplit {
    private String mode;
    private BigDecimal amount;
    private double percentage;
}

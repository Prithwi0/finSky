package com.finsight.backend.dto;

import lombok.*;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AlertResponse {
    private String category;
    private String type;
    private String message;
    private BigDecimal spent;
    private BigDecimal limit;
    private double percentage;
}

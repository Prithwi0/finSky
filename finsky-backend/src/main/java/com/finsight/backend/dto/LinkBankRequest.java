package com.finsight.backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LinkBankRequest {
    @NotBlank(message = "Bank name is required")
    private String bankName;
}

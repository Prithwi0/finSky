package com.finsight.backend.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthResponse {
    private String token;
    private boolean onboardingComplete;
    private String fullName;
    private String message;
    private String otpSentTo;
}

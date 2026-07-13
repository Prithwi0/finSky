package com.finsight.backend.service;

import com.finsight.backend.dto.*;
import com.finsight.backend.exception.BadRequestException;
import com.finsight.backend.exception.ResourceNotFoundException;
import com.finsight.backend.model.User;
import com.finsight.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final OtpService otpService;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already registered");
        }
        if (userRepository.existsByPhone(request.getPhone())) {
            throw new BadRequestException("Phone number already registered");
        }

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .onboardingComplete(false)
                .build();

        userRepository.save(user);
        otpService.generateOtp(request.getPhone());

        return AuthResponse.builder()
                .message("Registration successful. OTP sent to your phone.")
                .otpSentTo(request.getPhone())
                .build();
    }

    public AuthResponse verifyOtp(OtpVerifyRequest request) {
        if (!otpService.verifyOtp(request.getPhone(), request.getOtp())) {
            throw new BadRequestException("Invalid OTP");
        }

        User user = userRepository.findByPhone(request.getPhone())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String token = jwtService.generateToken(user.getId(), user.getEmail());

        return AuthResponse.builder()
                .token(token)
                .onboardingComplete(user.isOnboardingComplete())
                .fullName(user.getFullName())
                .message("OTP verified successfully")
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadRequestException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Invalid email or password");
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail());

        return AuthResponse.builder()
                .token(token)
                .onboardingComplete(user.isOnboardingComplete())
                .fullName(user.getFullName())
                .message("Login successful")
                .build();
    }

    public AuthResponse resendOtp(ResendOtpRequest request) {
        userRepository.findByPhone(request.getPhone())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with this phone number"));

        otpService.resendOtp(request.getPhone());

        return AuthResponse.builder()
                .message("OTP resent successfully")
                .otpSentTo(request.getPhone())
                .build();
    }
}

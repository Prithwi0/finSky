package com.finsight.backend.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.concurrent.ConcurrentHashMap;

@Service
@Slf4j
public class OtpService {

    private static final String DEMO_OTP = "123456";
    private final ConcurrentHashMap<String, String> otpStore = new ConcurrentHashMap<>();
    private final SecureRandom random = new SecureRandom();

    /**
     * Generates a 6-digit OTP for the given phone number.
     * In demo mode, the OTP is logged to console.
     * For production, plug in a real SMS provider (e.g., Twilio, MSG91).
     */
    public String generateOtp(String phone) {
        String otp = String.format("%06d", random.nextInt(999999));
        otpStore.put(phone, otp);
        log.info("##################################################");
        log.info("### DEVELOPMENT OTP FOR {}: {} ###", phone, otp);
        log.info("##################################################");
        return otp;
    }

    public boolean verifyOtp(String phone, String otp) {
        String storedOtp = otpStore.get(phone);
        if (storedOtp != null && storedOtp.equals(otp)) {
            otpStore.remove(phone);
            return true;
        }
        return false;
    }

    public void resendOtp(String phone) {
        generateOtp(phone);
    }
}

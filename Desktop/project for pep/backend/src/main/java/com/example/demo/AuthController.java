package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserRepository repo;

    @Autowired
    private EmailService emailService;

    // Login API
    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> data) {

        String email = data.get("email");
        String password = data.get("password");

        System.out.println("Login attempt for email: " + email);

        User user = repo.findByEmail(email).orElse(null);

        if (user == null) {
            System.out.println("User NOT found in DB");
            return Map.of(
                    "status", "error",
                    "message", "User not found");
        }

        System.out.println("User found. DB Password: " + user.getPassword());
        System.out.println("Entered Password: " + password);

        if (user.getPassword().equals(password)) {
            System.out.println("Password MATCHED");
            return Map.of(
                    "status", "success",
                    "role", user.getRole(),
                    "username", user.getUsername());
        }

        System.out.println("Password NOT matched");

        return Map.of(
                "status", "error",
                "message", "Invalid credentials");
    }
}
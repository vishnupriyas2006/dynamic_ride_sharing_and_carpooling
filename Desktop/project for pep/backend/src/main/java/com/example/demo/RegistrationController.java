package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin("*")
public class RegistrationController {

    @Autowired
    private RegistrationService registrationService;

    @Autowired
    private UserRepository repo;

    @PostMapping(value = "/register", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, String> register(
            @RequestPart("user") String userJson,
            @RequestPart("file") MultipartFile file) {

        try {
            ObjectMapper objectMapper = new ObjectMapper();
            User user = objectMapper.readValue(userJson, User.class);

            String email = user.getEmail();
            System.out.println("Register attempt for email: " + email);

            Optional<User> existingUser = repo.findByEmail(email);
            System.out.println("Exists in DB: " + existingUser.isPresent());

            if (existingUser.isPresent()) {
                System.out.println("Registration blocked: Email already exists");
                return Map.of(
                        "status", "error",
                        "message", "Email already exists");
            }

            registrationService.registerUser(user, file);

            System.out.println("User successfully saved to DB");

            return Map.of(
                    "status", "success",
                    "message", "User registered successfully");

        } catch (Exception e) {
            e.printStackTrace();
            return Map.of(
                    "status", "error",
                    "message", "Registration failed");
        }
    }
}
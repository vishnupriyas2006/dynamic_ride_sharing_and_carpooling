package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Random;
import java.security.SecureRandom;

@Service
public class RegistrationService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    // Directory for uploads
    private static final String UPLOAD_DIR = "uploads/";

    public void registerUser(User user, MultipartFile document) throws IOException {

        // 1. Generate Random Password (8 characters)
        String rawPassword = generateRandomPassword(8);

        // 2. Generate Username (FirstName + 3-digit random number)
        String generatedUsername = user.getFirstName() + (new Random().nextInt(900) + 100);
        user.setUsername(generatedUsername);

        // 3. Store password directly (NO encryption for now)
        user.setPassword(rawPassword);

        // 4. Handle File Upload
        if (document != null && !document.isEmpty()) {

            Path uploadPath = Paths.get(UPLOAD_DIR);

            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String fileName = System.currentTimeMillis() + "_" + document.getOriginalFilename();
            Path filePath = uploadPath.resolve(fileName);

            Files.copy(document.getInputStream(), filePath);

            user.setDocPath(filePath.toString());
        }

        // 5. Save User
        userRepository.save(user);

        // 6. Send Email with credentials
        emailService.sendCredentials(user.getEmail(), generatedUsername, rawPassword);
    }

    private String generateRandomPassword(int length) {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        SecureRandom random = new SecureRandom();
        StringBuilder sb = new StringBuilder();

        for (int i = 0; i < length; i++) {
            int index = random.nextInt(chars.length());
            sb.append(chars.charAt(index));
        }

        return sb.toString();
    }
}

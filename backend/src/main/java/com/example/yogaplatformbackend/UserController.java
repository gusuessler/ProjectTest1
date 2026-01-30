package com.example.yogaplatformbackend;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import javax.crypto.spec.SecretKeySpec;
import java.security.Key;
import java.nio.charset.StandardCharsets;
import java.util.Optional;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;

@CrossOrigin(origins = { "http://localhost:4200", "http://localhost:4201", "http://localhost:4000" })
@RestController
@RequestMapping("/api/users")
public class UserController {
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private static final String SECRET_KEY = "your-very-secret-key-must-be-at-least-32-characters-long-for-hs256"; // Use
                                                                                                                   // a
                                                                                                                   // secure
                                                                                                                   // key
                                                                                                                   // in
                                                                                                                   // production!
    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody User user) {
        if (userRepository.existsById(user.getUsername())) {
            return ResponseEntity.badRequest().body("Username already exists");
        }

        // Hash the password before storing
        String hashedPassword = passwordEncoder.encode(user.getPassword());
        user.setPassword(hashedPassword);
        userRepository.save(user);
        return ResponseEntity.ok("Registration successful");
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User user) {
        try {
            // Since username is the @Id, use findById
            Optional<User> userOpt = userRepository.findById(user.getUsername());

            if (userOpt.isPresent()) {
                User existing = userOpt.get();

                if (passwordEncoder.matches(user.getPassword(), existing.getPassword())) {
                    // Ensure SECRET_KEY is exactly 32 bytes (256 bits) for HS256
                    byte[] keyBytes = SECRET_KEY.getBytes(StandardCharsets.UTF_8);
                    // Pad or truncate to exactly 32 bytes
                    byte[] key32 = new byte[32];
                    System.arraycopy(keyBytes, 0, key32, 0, Math.min(keyBytes.length, 32));

                    // Create SecretKey from bytes
                    Key signingKey = new SecretKeySpec(key32, SignatureAlgorithm.HS256.getJcaName());

                    // Build a JWT
                    String token = Jwts.builder()
                            .setSubject(existing.getUsername())
                            .claim("role", existing.getRole())
                            .signWith(SignatureAlgorithm.HS256, signingKey)
                            .compact();
                    return ResponseEntity.ok(token);
                }
            }
            return ResponseEntity.status(401).body("Invalid username or password");
        } catch (Exception e) {
            // Log the full exception for debugging
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error: " + e.getClass().getSimpleName() + " - " + e.getMessage());
        }
    }

    @GetMapping("/{username}")
    public ResponseEntity<?> getUserProfile(@PathVariable String username) {
        Optional<User> userOpt = userRepository.findById(username);

        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = userOpt.get();
        // Create a DTO to avoid sending password
        UserProfileDTO profile = new UserProfileDTO();
        profile.setUsername(user.getUsername());
        profile.setRole(user.getRole());
        // Map entity's profileImage to DTO's profilePictureUrl
        profile.setProfilePictureUrl(user.getProfileImage());

        return ResponseEntity.ok(profile);
    }

    @PutMapping("/{username}/profile-picture")
    public ResponseEntity<?> updateProfilePicture(@PathVariable String username,
            @RequestBody ProfilePictureRequest request) {
        Optional<User> userOpt = userRepository.findById(username);

        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = userOpt.get();
        // Map DTO's profilePictureUrl to entity's profileImage
        user.setProfileImage(request.getProfilePictureUrl());
        userRepository.save(user);

        return ResponseEntity.ok().body("Profile picture updated successfully");
    }

    // Inner class for request body
    public static class ProfilePictureRequest {
        private String profilePictureUrl;

        public String getProfilePictureUrl() {
            return profilePictureUrl;
        }

        public void setProfilePictureUrl(String profilePictureUrl) {
            this.profilePictureUrl = profilePictureUrl;
        }
    }

    // DTO for user profile (excludes password)
    public static class UserProfileDTO {
        private String username;
        private String role;
        private String profilePictureUrl;

        public String getUsername() {
            return username;
        }

        public void setUsername(String username) {
            this.username = username;
        }

        public String getRole() {
            return role;
        }

        public void setRole(String role) {
            this.role = role;
        }

        public String getProfilePictureUrl() {
            return profilePictureUrl;
        }

        public void setProfilePictureUrl(String profilePictureUrl) {
            this.profilePictureUrl = profilePictureUrl;
        }
    }
}
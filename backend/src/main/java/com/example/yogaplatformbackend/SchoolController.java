package com.example.yogaplatformbackend;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@CrossOrigin(origins = { "http://localhost:4200", "http://localhost:4201", "http://localhost:4000" })
@RestController
@RequestMapping("/api/schools")
public class SchoolController {

    private final YogaSchoolRepository yogaSchoolRepository;
    private final UserRepository userRepository;

    public SchoolController(YogaSchoolRepository yogaSchoolRepository, UserRepository userRepository) {
        this.yogaSchoolRepository = yogaSchoolRepository;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<?> createSchool(@RequestBody YogaSchool yogaSchool, @RequestParam String username) {
        User owner = userRepository.findById(username).orElse(null);

        if (owner == null) {
            return ResponseEntity.badRequest().body("User not found");
        }

        if (!"TEACHER".equals(owner.getRole())) {
            return ResponseEntity.badRequest().body("Only teachers can register schools");
        }

        yogaSchool.setOwner(owner);
        YogaSchool savedSchool = yogaSchoolRepository.save(yogaSchool);
        return ResponseEntity.ok(savedSchool);
    }

    @GetMapping("/teacher/{username}")
    public List<YogaSchool> getSchoolsByTeacher(@PathVariable String username) {
        return yogaSchoolRepository.findByOwnerUsername(username);
    }

    @GetMapping("/{id}")
    public ResponseEntity<YogaSchool> getSchoolById(@PathVariable Long id) {
        return yogaSchoolRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}

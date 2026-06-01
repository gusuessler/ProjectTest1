package com.example.yogaplatformbackend;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@CrossOrigin(origins = { "http://localhost:4200", "http://localhost:4201", "http://localhost:4000" })
@RestController
@RequestMapping("/api/classes")
public class YogaClassController {

    private final YogaClassRepository yogaClassRepository;
    private final UserRepository userRepository;

    public YogaClassController(YogaClassRepository yogaClassRepository, UserRepository userRepository) {
        this.yogaClassRepository = yogaClassRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public List<YogaClass> getAllClasses() {
        return yogaClassRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> createClass(@RequestBody YogaClass yogaClass, @RequestParam String username) {
        try {
            User instructor = userRepository.findById(username).orElse(null);
            if (instructor == null || !"TEACHER".equals(instructor.getRole())) {
                return ResponseEntity.badRequest().body("Invalid instructor");
            }

            yogaClass.setInstructor(instructor);
            YogaClass savedClass = yogaClassRepository.save(yogaClass);
            return ResponseEntity.ok(savedClass);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error creating class: " + e.getMessage() + " | root cause: " + (e.getCause() != null ? e.getCause().getMessage() : "none"));
        }
    }

    @GetMapping("/instructor/{username}")
    public List<YogaClass> getClassesByInstructor(@PathVariable String username) {
        return yogaClassRepository.findByInstructorUsername(username);
    }

    @GetMapping("/participant/{username}")
    public List<YogaClass> getClassesByParticipant(@PathVariable String username) {
        return yogaClassRepository.findByParticipantsUsername(username);
    }

    @GetMapping("/{id}")
    public ResponseEntity<YogaClass> getClassById(@PathVariable Long id) {
        return yogaClassRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/join")
    public ResponseEntity<?> joinClass(@PathVariable Long id, @RequestParam String username) {
        YogaClass yogaClass = yogaClassRepository.findById(id).orElse(null);
        if (yogaClass == null) {
            return ResponseEntity.notFound().build();
        }

        User user = userRepository.findById(username).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body("User not found");
        }

        yogaClass.getParticipants().add(user);
        yogaClassRepository.save(yogaClass);
        return ResponseEntity.ok().body("Successfully joined class");
    }

    @PostMapping("/{id}/leave")
    public ResponseEntity<?> leaveClass(@PathVariable Long id, @RequestParam String username) {
        YogaClass yogaClass = yogaClassRepository.findById(id).orElse(null);
        if (yogaClass == null) {
            return ResponseEntity.notFound().build();
        }

        User user = userRepository.findById(username).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body("User not found");
        }

        yogaClass.getParticipants().remove(user);
        yogaClassRepository.save(yogaClass);
        return ResponseEntity.ok().body("Successfully left class");
    }
}

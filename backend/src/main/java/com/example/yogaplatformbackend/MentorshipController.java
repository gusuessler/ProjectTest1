package com.example.yogaplatformbackend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/mentorship")
@CrossOrigin(origins = { "http://localhost:4200", "http://localhost:4201", "http://localhost:4000" })
public class MentorshipController {

    @Autowired
    private MentorshipService mentorshipService;

    @PostMapping("/request")
    public ResponseEntity<Mentorship> requestMentorship(@RequestBody Map<String, String> payload) {
        String student = payload.get("studentUsername");
        String teacher = payload.get("teacherUsername");
        return ResponseEntity.ok(mentorshipService.requestMentorship(student, teacher));
    }

    @PostMapping("/{id}/accept")
    public ResponseEntity<Mentorship> acceptMentorship(@PathVariable Long id) {
        return ResponseEntity.ok(mentorshipService.acceptMentorship(id));
    }

    @GetMapping("/teachers/{username}")
    public ResponseEntity<List<Mentorship>> getTeachers(@PathVariable String username) {
        return ResponseEntity.ok(mentorshipService.getTeachers(username));
    }

    @GetMapping("/students/{username}")
    public ResponseEntity<List<Mentorship>> getStudents(@PathVariable String username) {
        return ResponseEntity.ok(mentorshipService.getStudents(username));
    }
}

package com.example.yogaplatformbackend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class MentorshipService {

    @Autowired
    private MentorshipRepository mentorshipRepository;

    @Autowired
    private UserRepository userRepository;

    public Mentorship requestMentorship(String studentUsername, String teacherUsername) {
        if (studentUsername.equals(teacherUsername)) {
            throw new IllegalArgumentException("Cannot be your own mentor");
        }

        // Check if exists
        Optional<Mentorship> existing = mentorshipRepository.findByStudentUsernameAndTeacherUsername(studentUsername,
                teacherUsername);
        if (existing.isPresent()) {
            return existing.get(); // Already exists
        }

        User student = userRepository.findByUsername(studentUsername);
        User teacher = userRepository.findByUsername(teacherUsername);

        if (student == null || teacher == null) {
            throw new IllegalArgumentException("User not found");
        }

        Mentorship mentorship = new Mentorship(student, teacher);
        return mentorshipRepository.save(mentorship);
    }

    public Mentorship acceptMentorship(Long id) {
        Mentorship mentorship = mentorshipRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Mentorship not found"));
        mentorship.setStatus("ACTIVE");
        mentorship.setStartDate(LocalDateTime.now());
        return mentorshipRepository.save(mentorship);
    }

    public List<Mentorship> getTeachers(String studentUsername) {
        return mentorshipRepository.findByStudentUsername(studentUsername);
    }

    public List<Mentorship> getStudents(String teacherUsername) {
        return mentorshipRepository.findByTeacherUsername(teacherUsername);
    }
}

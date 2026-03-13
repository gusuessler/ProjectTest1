package com.example.yogaplatformbackend;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MentorshipRepository extends JpaRepository<Mentorship, Long> {
    List<Mentorship> findByStudentUsername(String username);

    List<Mentorship> findByTeacherUsername(String username);

    Optional<Mentorship> findByStudentUsernameAndTeacherUsername(String studentUsername, String teacherUsername);
}

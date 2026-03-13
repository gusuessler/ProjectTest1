package com.example.yogaplatformbackend;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "mentorships")
public class Mentorship {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_username", referencedColumnName = "username", nullable = false)
    private User student;

    @ManyToOne
    @JoinColumn(name = "teacher_username", referencedColumnName = "username", nullable = false)
    private User teacher;

    @Column(nullable = false)
    private String status; // PENDING, ACTIVE, REJECTED, COMPLETED

    private LocalDateTime startDate;

    private LocalDateTime createdAt;

    public Mentorship() {
        this.createdAt = LocalDateTime.now();
        this.status = "PENDING";
    }

    public Mentorship(User student, User teacher) {
        this();
        this.student = student;
        this.teacher = teacher;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getStudent() {
        return student;
    }

    public void setStudent(User student) {
        this.student = student;
    }

    public User getTeacher() {
        return teacher;
    }

    public void setTeacher(User teacher) {
        this.teacher = teacher;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDateTime startDate) {
        this.startDate = startDate;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}

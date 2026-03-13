package com.example.yogaplatformbackend;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "yoga_classes")
public class YogaClass {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private LocalDateTime startTime;

    @Column(nullable = false)
    private int durationMinutes;

    @ManyToOne
    @JoinColumn(name = "instructor_username", nullable = false)
    private User instructor;

    private Double latitude;
    private Double longitude;
    private String locationName; // E.g. "Central Park" or "Yuj Main Studio"

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ClassType classType = ClassType.IN_PERSON; // Default to in-person

    private String meetingLink; // For online/remote classes

    private boolean inviteOnly = false; // Default to open

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(name = "class_participants", joinColumns = @JoinColumn(name = "class_id"), inverseJoinColumns = @JoinColumn(name = "user_username"))
    private java.util.Set<User> participants = new java.util.HashSet<>();

    public enum ClassType {
        IN_PERSON,
        ONLINE,
        REMOTE
    }

    public YogaClass() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }

    public int getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(int durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public User getInstructor() {
        return instructor;
    }

    public void setInstructor(User instructor) {
        this.instructor = instructor;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public String getLocationName() {
        return locationName;
    }

    public void setLocationName(String locationName) {
        this.locationName = locationName;
    }

    public boolean isInviteOnly() {
        return inviteOnly;
    }

    public void setInviteOnly(boolean inviteOnly) {
        this.inviteOnly = inviteOnly;
    }

    public java.util.Set<User> getParticipants() {
        return participants;
    }

    public void setParticipants(java.util.Set<User> participants) {
        this.participants = participants;
    }

    public ClassType getClassType() {
        return classType;
    }

    public void setClassType(ClassType classType) {
        this.classType = classType;
    }

    public String getMeetingLink() {
        return meetingLink;
    }

    public void setMeetingLink(String meetingLink) {
        this.meetingLink = meetingLink;
    }
}

package com.example.yogaplatformbackend;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class User {
    @Id
    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String role; // "STUDENT", "TEACHER", "PRACTITIONER"

    @Column(columnDefinition = "TEXT")
    private String profileImage;

    public User() {
    } // default constructor for JPA and JSON

    public User(String username, String password, String role) {
        this.username = username;
        this.password = password;
        this.role = role;
    }

    // Getters and setters
    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(name = "user_lineages", joinColumns = @JoinColumn(name = "user_username"), inverseJoinColumns = @JoinColumn(name = "lineage_id"))
    private java.util.Set<Lineage> lineages = new java.util.HashSet<>();

    public java.util.Set<Lineage> getLineages() {
        return lineages;
    }

    public void setLineages(java.util.Set<Lineage> lineages) {
        this.lineages = lineages;
    }

    public String getProfileImage() {
        return profileImage;
    }

    public void setProfileImage(String profileImage) {
        this.profileImage = profileImage;
    }
}
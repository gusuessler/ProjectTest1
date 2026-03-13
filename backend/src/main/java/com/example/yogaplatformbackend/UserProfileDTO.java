package com.example.yogaplatformbackend;

public class UserProfileDTO {
    private String username;
    private String role;
    private String profilePictureUrl;
    private java.util.Set<Lineage> lineages;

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

    public java.util.Set<Lineage> getLineages() {
        return lineages;
    }

    public void setLineages(java.util.Set<Lineage> lineages) {
        this.lineages = lineages;
    }
}

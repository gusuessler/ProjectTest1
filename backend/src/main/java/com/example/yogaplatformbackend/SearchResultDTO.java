package com.example.yogaplatformbackend;

import java.util.List;

public class SearchResultDTO {
    private List<UserProfileDTO> users;
    private List<YogaSchool> schools;
    private List<YogaClass> classes;
    private List<Lineage> lineages;

    public SearchResultDTO() {
    }

    public SearchResultDTO(List<UserProfileDTO> users, List<YogaSchool> schools, List<YogaClass> classes,
            List<Lineage> lineages) {
        this.users = users;
        this.schools = schools;
        this.classes = classes;
        this.lineages = lineages;
    }

    public List<UserProfileDTO> getUsers() {
        return users;
    }

    public void setUsers(List<UserProfileDTO> users) {
        this.users = users;
    }

    public List<YogaSchool> getSchools() {
        return schools;
    }

    public void setSchools(List<YogaSchool> schools) {
        this.schools = schools;
    }

    public List<YogaClass> getClasses() {
        return classes;
    }

    public void setClasses(List<YogaClass> classes) {
        this.classes = classes;
    }

    public List<Lineage> getLineages() {
        return lineages;
    }

    public void setLineages(List<Lineage> lineages) {
        this.lineages = lineages;
    }
}

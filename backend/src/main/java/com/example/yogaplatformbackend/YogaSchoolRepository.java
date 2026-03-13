package com.example.yogaplatformbackend;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface YogaSchoolRepository extends JpaRepository<YogaSchool, Long> {
    List<YogaSchool> findByOwnerUsername(String username);

    List<YogaSchool> findByNameContainingIgnoreCase(String name);
}

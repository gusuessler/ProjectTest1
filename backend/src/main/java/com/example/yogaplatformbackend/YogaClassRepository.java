package com.example.yogaplatformbackend;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface YogaClassRepository extends JpaRepository<YogaClass, Long> {
    List<YogaClass> findByInstructorUsername(String username);
}

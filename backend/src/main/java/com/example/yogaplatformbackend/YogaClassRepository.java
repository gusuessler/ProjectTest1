package com.example.yogaplatformbackend;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface YogaClassRepository extends JpaRepository<YogaClass, Long> {
    List<YogaClass> findByInstructorUsername(String username);

    @Query("SELECT c FROM YogaClass c JOIN c.participants p WHERE p.username = :username")
    List<YogaClass> findByParticipantsUsername(@Param("username") String username);

    List<YogaClass> findByTitleContainingIgnoreCase(String title);
}

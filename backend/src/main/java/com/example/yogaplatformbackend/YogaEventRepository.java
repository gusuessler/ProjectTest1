package com.example.yogaplatformbackend;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface YogaEventRepository extends JpaRepository<YogaEvent, Long> {
    List<YogaEvent> findByOrganizerUsername(String username);
}

package com.example.yogaplatformbackend;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface LineageRepository extends JpaRepository<Lineage, Long> {
    Optional<Lineage> findByName(String name);

    java.util.List<Lineage> findByNameContainingIgnoreCase(String name);
}

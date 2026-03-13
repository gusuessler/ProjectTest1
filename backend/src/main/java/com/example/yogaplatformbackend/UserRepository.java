package com.example.yogaplatformbackend;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepository extends JpaRepository<User, String> {
    // JpaRepository provides basic CRUD operations:
    // - save(User) - save or update
    // - findById(String) - find by username (since username is the ID)
    // - findAll() - get all users
    // - deleteById(String) - delete by username
    // - existsById(String) - check if user exists

    // Custom query method (optional, but useful)
    User findByUsername(String username);

    java.util.List<User> findByUsernameContainingIgnoreCase(String username);
}

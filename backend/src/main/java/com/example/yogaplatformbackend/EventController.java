package com.example.yogaplatformbackend;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@CrossOrigin(origins = { "http://localhost:4200", "http://localhost:4201", "http://localhost:4000" })
@RestController
@RequestMapping("/api/events")
public class EventController {

    private final YogaEventRepository eventRepository;
    private final UserRepository userRepository;

    public EventController(YogaEventRepository eventRepository, UserRepository userRepository) {
        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public List<YogaEvent> getAllEvents() {
        return eventRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> createEvent(@RequestBody YogaEvent event, @RequestParam String username) {
        User organizer = userRepository.findById(username).orElse(null);
        if (organizer == null) {
            return ResponseEntity.badRequest().body("Invalid organizer");
        }
        // Assuming only TEACHERs can create events, but can relax this if needed
        if (!"TEACHER".equals(organizer.getRole())) {
            return ResponseEntity.badRequest().body("Only teachers can create events");
        }

        event.setOrganizer(organizer);
        YogaEvent savedEvent = eventRepository.save(event);
        return ResponseEntity.ok(savedEvent);
    }

    @GetMapping("/organizer/{username}")
    public List<YogaEvent> getEventsByOrganizer(@PathVariable String username) {
        return eventRepository.findByOrganizerUsername(username);
    }

    @GetMapping("/{id}")
    public ResponseEntity<YogaEvent> getEventById(@PathVariable Long id) {
        return eventRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}

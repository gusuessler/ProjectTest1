package com.example.yogaplatformbackend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/lineages")
@CrossOrigin(origins = { "http://localhost:4200", "http://localhost:4201", "http://localhost:4000" })
public class LineageController {

    @Autowired
    private LineageService lineageService;

    @GetMapping
    public List<Lineage> getAllLineages() {
        return lineageService.getAllLineages();
    }
}

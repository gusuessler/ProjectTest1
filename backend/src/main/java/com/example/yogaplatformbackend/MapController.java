package com.example.yogaplatformbackend;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;
import java.util.List;

@CrossOrigin(origins = { "http://localhost:4200", "http://localhost:4201", "http://localhost:4000" })
@RestController
@RequestMapping("/api/map")
public class MapController {

    private final YogaSchoolRepository yogaSchoolRepository;
    private final YogaClassRepository yogaClassRepository;

    public MapController(YogaSchoolRepository yogaSchoolRepository, YogaClassRepository yogaClassRepository) {
        this.yogaSchoolRepository = yogaSchoolRepository;
        this.yogaClassRepository = yogaClassRepository;
    }

    @GetMapping("/data")
    public MapDataDTO getMapData() {
        List<YogaSchool> schools = yogaSchoolRepository.findAll();
        List<YogaClass> classes = yogaClassRepository.findAll();

        java.util.List<MapDataDTO.Feature> features = new java.util.ArrayList<>();

        // Convert Schools to Features
        for (YogaSchool school : schools) {
            if (school.getLatitude() != null && school.getLongitude() != null) {
                java.util.Map<String, Object> props = new java.util.HashMap<>();
                props.put("id", school.getId());
                props.put("name", school.getName());
                props.put("address", school.getAddress());
                props.put("description", school.getDescription());
                props.put("imageUrl", school.getImageUrl());
                props.put("type", "school");

                features.add(new MapDataDTO.Feature(
                        new MapDataDTO.Geometry(school.getLongitude(), school.getLatitude()),
                        props));
            }
        }

        // Convert Classes to Features
        for (YogaClass yogaClass : classes) {
            if (yogaClass.getLatitude() != null && yogaClass.getLongitude() != null) {
                java.util.Map<String, Object> props = new java.util.HashMap<>();
                props.put("id", yogaClass.getId());
                props.put("title", yogaClass.getTitle());
                props.put("startTime", yogaClass.getStartTime().toString());
                props.put("type", "class");

                features.add(new MapDataDTO.Feature(
                        new MapDataDTO.Geometry(yogaClass.getLongitude(), yogaClass.getLatitude()),
                        props));
            }
        }

        return new MapDataDTO(features);
    }
}

package com.example.yogaplatformbackend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class SearchService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private YogaSchoolRepository schoolRepository;

    @Autowired
    private YogaClassRepository classRepository;

    @Autowired
    private LineageRepository lineageRepository;

    public SearchResultDTO search(String query) {
        if (query == null || query.trim().isEmpty()) {
            return new SearchResultDTO(List.of(), List.of(), List.of(), List.of());
        }

        List<User> users = userRepository.findByUsernameContainingIgnoreCase(query);
        List<UserProfileDTO> userDTOs = users.stream().map(user -> {
            UserProfileDTO dto = new UserProfileDTO();
            dto.setUsername(user.getUsername());
            dto.setRole(user.getRole());
            dto.setProfilePictureUrl(user.getProfileImage());
            dto.setLineages(user.getLineages());
            return dto;
        }).collect(Collectors.toList());

        List<YogaSchool> schools = schoolRepository.findByNameContainingIgnoreCase(query);
        List<YogaClass> classes = classRepository.findByTitleContainingIgnoreCase(query);
        List<Lineage> lineages = lineageRepository.findByNameContainingIgnoreCase(query);

        return new SearchResultDTO(userDTOs, schools, classes, lineages);
    }
}

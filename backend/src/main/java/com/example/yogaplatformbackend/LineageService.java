package com.example.yogaplatformbackend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import jakarta.annotation.PostConstruct;
import java.util.Arrays;
import java.util.List;

@Service
public class LineageService {

    @Autowired
    private LineageRepository lineageRepository;

    @PostConstruct
    public void seedLineages() {
        if (lineageRepository.count() == 0) {
            List<Lineage> lineages = Arrays.asList(
                    new Lineage(
                            "Ashtanga Yoga",
                            "Pattabhi Jois",
                            "A rigorous, athletic lineage following a specific fixed sequence synced with breath.",
                            "Mysore Style: Memorize the sequence and practice at your own pace."),
                    new Lineage(
                            "Iyengar Yoga",
                            "B.K.S. Iyengar",
                            "Focuses on precision, alignment, and the therapeutic use of props.",
                            "Static poses held for longer durations to explore anatomy."),
                    new Lineage(
                            "Viniyoga",
                            "T.K.V. Desikachar",
                            "Focuses on the individual, adapting the practice to each person's needs.",
                            "Therapeutic application and one-on-one transmission."));
            lineageRepository.saveAll(lineages);
        }
    }

    public List<Lineage> getAllLineages() {
        return lineageRepository.findAll();
    }
}

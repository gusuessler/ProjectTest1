package com.example.yogaplatformbackend;

import java.util.List;
import java.util.Map;

public class MapDataDTO {
    private String type = "FeatureCollection";
    private List<Feature> features;

    public MapDataDTO(List<Feature> features) {
        this.features = features;
    }

    public String getType() {
        return type;
    }

    public List<Feature> getFeatures() {
        return features;
    }

    public static class Feature {
        private String type = "Feature";
        private Geometry geometry;
        private Map<String, Object> properties;

        public Feature(Geometry geometry, Map<String, Object> properties) {
            this.geometry = geometry;
            this.properties = properties;
        }

        public String getType() {
            return type;
        }

        public Geometry getGeometry() {
            return geometry;
        }

        public Map<String, Object> getProperties() {
            return properties;
        }
    }

    public static class Geometry {
        private String type = "Point";
        private List<Double> coordinates; // [longitude, latitude]

        public Geometry(Double longitude, Double latitude) {
            this.coordinates = List.of(longitude, latitude);
        }

        public String getType() {
            return type;
        }

        public List<Double> getCoordinates() {
            return coordinates;
        }
    }
}

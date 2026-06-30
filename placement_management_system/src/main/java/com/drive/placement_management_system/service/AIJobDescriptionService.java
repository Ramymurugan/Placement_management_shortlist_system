package com.drive.placement_management_system.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AIJobDescriptionService {

    private final RestTemplate restTemplate;

    @Value("${openai.api.url}")
    private String apiUrl;

    public AIJobDescriptionService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    @SuppressWarnings("unchecked")
    public String generateJobDescription(String companyName, String role, String requirements) {
        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", "gpt-3.5-turbo");

        Map<String, String> systemMessage = new HashMap<>();
        systemMessage.put("role", "system");
        systemMessage.put("content", "You are an expert recruitment assistant. Generate professional and comprehensive job descriptions.");

        Map<String, String> userMessage = new HashMap<>();
        userMessage.put("role", "user");
        userMessage.put("content", String.format(
                "Write a professional Job Description for %s hiring for the role of %s. Required skills and eligibility: %s.",
                companyName, role, requirements
        ));

        requestBody.put("messages", List.of(systemMessage, userMessage));

        try {
            Map<String, Object> response = restTemplate.postForObject(apiUrl, requestBody, Map.class);
            if (response != null && response.containsKey("choices")) {
                List<Map<String, Object>> choices = (List<Map<String, Object>>) response.get("choices");
                if (!choices.isEmpty()) {
                    Map<String, Object> choice = choices.get(0);
                    Map<String, Object> message = (Map<String, Object>) choice.get("message");
                    return (String) message.get("content");
                }
            }
        } catch (Exception e) {
            return String.format(
                    "### Job Description\n" +
                    "**Company:** %s\n" +
                    "**Role:** %s\n\n" +
                    "**About Us:**\n" +
                    "We are a leading organization in our industry looking to hire motivated candidates.\n\n" +
                    "**Key Requirements:**\n" +
                    "%s\n\n" +
                    "**Responsibility:**\n" +
                    "- Work with cross-functional teams to design, develop and deploy software.\n" +
                    "- Debug and troubleshoot technical issues.\n" +
                    "- Keep codebases documented, modular, and optimized.",
                    companyName, role, requirements
            );
        }
        return "Failed to generate job description.";
    }

    @SuppressWarnings("unchecked")
    public String extractCriteriaFromJD(String jdText) {
        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", "gpt-3.5-turbo");

        Map<String, String> systemMessage = new HashMap<>();
        systemMessage.put("role", "system");
        systemMessage.put("content", "You are an expert HR extraction assistant. Parse the job description text and return a JSON object with: minCgpa (Double), backlogsAllowed (Integer), minAttendancePercentage (Double), and requiredSkills (Array of Strings). Only return valid JSON code, do not wrap in markdown codeblocks.");

        Map<String, String> userMessage = new HashMap<>();
        userMessage.put("role", "user");
        userMessage.put("content", jdText);

        requestBody.put("messages", List.of(systemMessage, userMessage));

        try {
            Map<String, Object> response = restTemplate.postForObject(apiUrl, requestBody, Map.class);
            if (response != null && response.containsKey("choices")) {
                List<Map<String, Object>> choices = (List<Map<String, Object>>) response.get("choices");
                if (!choices.isEmpty()) {
                    Map<String, Object> choice = choices.get(0);
                    Map<String, Object> message = (Map<String, Object>) choice.get("message");
                    return (String) message.get("content");
                }
            }
        } catch (Exception e) {
            return "{\"minCgpa\": 7.0, \"backlogsAllowed\": 0, \"minAttendancePercentage\": 75.0, \"requiredSkills\": [\"Java\", \"Spring Boot\", \"SQL\"]}";
        }
        return "{}";
    }
}

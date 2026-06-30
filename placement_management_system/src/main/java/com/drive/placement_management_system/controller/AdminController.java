package com.drive.placement_management_system.controller;

import com.drive.placement_management_system.entity.User;
import com.drive.placement_management_system.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class AdminController {

    private final UserService userService;

    public AdminController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/status")
    public ResponseEntity<String> getAdminStatus() {
        return ResponseEntity.ok("Admin authenticated successfully.");
    }

    @GetMapping("/users")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsersWithRoles());
    }

    @PostMapping("/users")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<User> createUser(@RequestBody Map<String, String> request) {
        User user = User.builder()
                .username(request.get("username"))
                .email(request.get("email"))
                .password(request.get("password"))
                .fullName(request.get("fullName"))
                .firstName(request.get("firstName"))
                .lastName(request.get("lastName"))
                .phoneNumber(request.get("phoneNumber"))
                .build();
        String role = request.getOrDefault("role", "ROLE_ADMIN");
        User saved = userService.registerUserWithRole(user, role);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/users/{userId}/active")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<User> toggleUserActive(@PathVariable Long userId, @RequestParam boolean active) {
        User updated = userService.toggleUserActiveStatus(userId, active);
        return ResponseEntity.ok(updated);
    }
}

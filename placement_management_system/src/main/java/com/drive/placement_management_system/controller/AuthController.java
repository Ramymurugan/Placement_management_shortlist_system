package com.drive.placement_management_system.controller;

import com.drive.placement_management_system.config.JwtUtil;
import com.drive.placement_management_system.dto.LoginRequest;
import com.drive.placement_management_system.dto.LoginResponse;
import com.drive.placement_management_system.entity.User;
import com.drive.placement_management_system.exception.UnauthorizedException;
import com.drive.placement_management_system.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final JwtUtil jwtUtil;
    private final UserService userService;

    public AuthController(AuthenticationManager authenticationManager,
                          UserDetailsService userDetailsService,
                          JwtUtil jwtUtil,
                          UserService userService) {
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.jwtUtil = jwtUtil;
        this.userService = userService;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUsernameOrEmail(), request.getPassword())
            );
        } catch (Exception e) {
            throw new UnauthorizedException("Invalid username or password");
        }

        final UserDetails userDetails = userDetailsService.loadUserByUsername(request.getUsernameOrEmail());
        final String jwt = jwtUtil.generateToken(userDetails);

        String roleName = userDetails.getAuthorities().stream()
                .map(org.springframework.security.core.GrantedAuthority::getAuthority)
                .filter(auth -> auth.startsWith("ROLE_"))
                .map(auth -> auth.substring(5))
                .findFirst()
                .orElse("ADMIN");

        return ResponseEntity.ok(LoginResponse.builder()
                .token(jwt)
                .usernameOrEmail(userDetails.getUsername())
                .role(roleName)
                .build());
    }

    @PostMapping("/register-admin")
    public ResponseEntity<User> registerAdmin(@Valid @RequestBody User user) {
        User saved = userService.registerUser(user);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/profile")
    public ResponseEntity<User> getProfile(@RequestParam String usernameOrEmail) {
        return ResponseEntity.ok(userService.getUserByUsernameOrEmail(usernameOrEmail));
    }

    @PutMapping("/profile")
    public ResponseEntity<User> updateProfile(@RequestParam String usernameOrEmail, @RequestBody User updatedDetails) {
        return ResponseEntity.ok(userService.updateProfile(usernameOrEmail, updatedDetails));
    }
}

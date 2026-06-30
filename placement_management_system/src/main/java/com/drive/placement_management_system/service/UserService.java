package com.drive.placement_management_system.service;

import com.drive.placement_management_system.entity.User;
import com.drive.placement_management_system.entity.Role;
import com.drive.placement_management_system.exception.BadRequestException;
import com.drive.placement_management_system.repository.UserRepository;
import com.drive.placement_management_system.repository.RoleRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, 
                       RoleRepository roleRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User registerUser(User user) {
        return registerUserWithRole(user, "ROLE_ADMIN");
    }

    public User registerUserWithRole(User user, String roleName) {
        if (userRepository.findByUsername(user.getUsername()).isPresent()) {
            throw new BadRequestException("Username is already taken");
        }
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new BadRequestException("Email is already registered");
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setActive(true);
        User savedUser = userRepository.save(user);

        Role role = Role.builder()
                .roleName(roleName)
                .user(savedUser)
                .build();
        roleRepository.save(role);

        return savedUser;
    }

    public User toggleUserActiveStatus(Long userId, boolean active) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new com.drive.placement_management_system.exception.ResourceNotFoundException("User not found"));
        user.setActive(active);
        return userRepository.save(user);
    }

    public User getUserByUsernameOrEmail(String usernameOrEmail) {
        return userRepository.findByUsername(usernameOrEmail)
                .or(() -> userRepository.findByEmail(usernameOrEmail))
                .orElseThrow(() -> new com.drive.placement_management_system.exception.ResourceNotFoundException("User not found"));
    }

    public User updateProfile(String usernameOrEmail, User updatedDetails) {
        User user = getUserByUsernameOrEmail(usernameOrEmail);
        user.setFullName(updatedDetails.getFullName());
        user.setEmail(updatedDetails.getEmail());
        user.setPhoneNumber(updatedDetails.getPhoneNumber());
        if (updatedDetails.getFirstName() != null) user.setFirstName(updatedDetails.getFirstName());
        if (updatedDetails.getLastName() != null) user.setLastName(updatedDetails.getLastName());
        return userRepository.save(user);
    }

    public List<Map<String, Object>> getAllUsersWithRoles() {
        return userRepository.findAll().stream()
                .filter(user -> !roleRepository.findByUserId(user.getId()).isEmpty())
                .map(user -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", user.getId());
                    map.put("username", user.getUsername());
                    map.put("email", user.getEmail());
                    map.put("fullName", user.getFullName());
                    map.put("active", user.isActive());
                    
                    String roleName = roleRepository.findByUserId(user.getId()).stream()
                            .map(Role::getRoleName)
                            .findFirst()
                            .orElse("ROLE_ADMIN");
                    map.put("role", roleName);
                    return map;
                }).collect(Collectors.toList());
    }
}

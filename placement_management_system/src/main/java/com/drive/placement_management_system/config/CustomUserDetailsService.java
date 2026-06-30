package com.drive.placement_management_system.config;

import com.drive.placement_management_system.entity.User;
import com.drive.placement_management_system.entity.Role;
import com.drive.placement_management_system.repository.UserRepository;
import com.drive.placement_management_system.repository.RoleRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;

    public CustomUserDetailsService(UserRepository userRepository, RoleRepository roleRepository) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String usernameOrEmail) throws UsernameNotFoundException {
        Optional<User> userOpt = userRepository.findByUsername(usernameOrEmail);
        if (userOpt.isEmpty()) {
            userOpt = userRepository.findByEmail(usernameOrEmail);
        }
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (!user.isActive()) {
                throw new UsernameNotFoundException("Access denied: Your account is deactivated.");
            }

            List<Role> roles = roleRepository.findByUserId(user.getId());
            List<SimpleGrantedAuthority> authorities = roles.stream()
                .map(r -> new SimpleGrantedAuthority(r.getRoleName()))
                .collect(Collectors.toList());
            
            boolean isSuperAdmin = authorities.stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_SUPER_ADMIN"));
            boolean isAdmin = authorities.stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
            
            if (isSuperAdmin && !isAdmin) {
                authorities.add(new SimpleGrantedAuthority("ROLE_ADMIN"));
                isAdmin = true;
            }

            if (!isAdmin && !isSuperAdmin) {
                throw new UsernameNotFoundException("Access denied: Only users with the ADMIN or SUPER_ADMIN role are allowed to log in.");
            }
            
            return new org.springframework.security.core.userdetails.User(
                user.getEmail(),
                user.getPassword(),
                authorities
            );
        }

        throw new UsernameNotFoundException("User not found with username/email: " + usernameOrEmail);
    }
}

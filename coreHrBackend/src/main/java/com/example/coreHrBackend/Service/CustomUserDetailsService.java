package com.example.coreHrBackend.Service;

import com.example.coreHrBackend.Model.User;
import com.example.coreHrBackend.Repository.AuthRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final AuthRepository authRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        if (email == null || email.isBlank()) {
            throw new UsernameNotFoundException("Email is required");
        }

        String normalizedEmail = email.trim().toLowerCase();
        User user = authRepository.findByEmail(normalizedEmail);
        if (user == null) {
            throw new UsernameNotFoundException("User not found with email: " + normalizedEmail);
        }

        List<SimpleGrantedAuthority> authorities = user.getRoles().stream()
                .filter(role -> role != null && !role.isBlank())
                .map(role -> {
                    String normalized = role.trim().toUpperCase();
                    String authority = normalized.startsWith("ROLE_") ? normalized : "ROLE_" + normalized;
                    return new SimpleGrantedAuthority(authority);
                })
                .toList();

        return org.springframework.security.core.userdetails.User
                .withUsername(user.getEmail())
                .password(user.getPasswordHash())
                .authorities(authorities)
                .build();
    }
}
package com.wareflow.service.impl;


import com.wareflow.dto.authResponseDTO.AuthResponseDTO;
import com.wareflow.dto.loginDTO.LoginRequestDTO;
import com.wareflow.dto.registerRequestDTO.RegisterRequestDTO;
import com.wareflow.entity.User;
import com.wareflow.enums.UserRole;
import com.wareflow.exception.UserNameNotFoundException;
import com.wareflow.repository.UserRepository;
import com.wareflow.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public String register(RegisterRequestDTO requestDTO)
    {
        if (userRepository.existsByEmail(requestDTO.getEmail()))
        {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already registered"
            );
        }

        User user=new User();

        user.setName(requestDTO.getName());
        user.setEmail(requestDTO.getEmail());
        user.setPassword(passwordEncoder.encode(requestDTO.getPassword()));
        user.setRole(UserRole.STAFF);
        user.setEnabled(true);
        user.setCreatedAt(LocalDateTime.now());

        userRepository.save(user);

        return "User registered successfully";
    }

    public AuthResponseDTO login(LoginRequestDTO request)
    {
        Authentication authentication= new UsernamePasswordAuthenticationToken(
                request.getEmail(),
                request.getPassword()
        );

        authenticationManager.authenticate(authentication);

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new UserNameNotFoundException("User not found"));

        String token= jwtService.generateToken(user);

        return new AuthResponseDTO(
                token,
                "Bearer",
                3600,
                user.getEmail(),
                user.getRole().name()
        );
    }


}

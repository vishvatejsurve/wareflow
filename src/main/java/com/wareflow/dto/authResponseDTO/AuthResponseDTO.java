package com.wareflow.dto.authResponseDTO;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class AuthResponseDTO {

    private String token;
    private String tokenType;
    private long expiresIn;
    private String email;
    private String role;
}

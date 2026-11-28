package com.abastiq.service;

import com.abastiq.dto.LoginRequest;
import com.abastiq.dto.LoginResponse;
import com.abastiq.entity.Usuario;
import com.abastiq.repository.UsuarioRepository;
import com.abastiq.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final UsuarioRepository usuarioRepository;
    private final JwtService jwtService;

    public LoginResponse login(LoginRequest request) {
        // 1. Autenticar credenciales (lanza excepción si falla)
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getCorreo(),
                        request.getContrasena()
                )
        );

        // 2. Cargar datos del usuario
        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getCorreo());
        Usuario usuario = usuarioRepository.findByCorreo(request.getCorreo())
                .orElseThrow();

        // 3. Generar JWT con el rol incluido
        String token = jwtService.generateToken(userDetails, usuario.getRol().name());

        // 4. Construir respuesta con el formato exacto del frontend
        LoginResponse.UserInfo userInfo = LoginResponse.UserInfo.builder()
                .id(usuario.getId())
                .nombre(usuario.getNombre())
                .correo(usuario.getCorreo())
                .rol(usuario.getRol().name())
                .build();

        return LoginResponse.builder()
                .accessToken(token)
                .user(userInfo)
                .build();
    }
}

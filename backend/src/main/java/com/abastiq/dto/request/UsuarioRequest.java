package com.abastiq.dto.request;

import com.abastiq.entity.Usuario.Rol;
import com.abastiq.entity.Usuario.Estado;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UsuarioRequest {

    @NotBlank(message = "El nombre es obligatorio")
    private String nombre;

    @NotBlank @Email(message = "Formato de correo inválido")
    private String correo;

    // Obligatorio solo en creación; en actualización puede ser null para no cambiar
    private String contrasena;

    @NotNull(message = "El rol es obligatorio")
    private Rol rol;

    private Estado estado;
}

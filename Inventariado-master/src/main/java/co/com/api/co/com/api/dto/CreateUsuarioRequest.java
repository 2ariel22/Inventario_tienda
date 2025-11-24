package co.com.api.co.com.api.dto;

import java.util.List;

public record CreateUsuarioRequest(
    String user,
    String password,
    String email,
    String nombre,
    String apellido,
    Boolean activo,
    List<Long> rolIds
) {}


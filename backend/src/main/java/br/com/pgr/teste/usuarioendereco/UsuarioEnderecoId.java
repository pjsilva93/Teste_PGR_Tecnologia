package br.com.pgr.teste.usuarioendereco;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.io.Serializable;
import java.util.Objects;
import java.util.UUID;

@Embeddable
public class UsuarioEnderecoId implements Serializable {

    @Column(name = "usuario_id")
    private UUID usuarioId;

    @Column(name = "endereco_id")
    private UUID enderecoId;

    public UsuarioEnderecoId() {}

    public UsuarioEnderecoId(UUID usuarioId, UUID enderecoId) {
        this.usuarioId = usuarioId;
        this.enderecoId = enderecoId;
    }

    public UUID getUsuarioId() {
        return usuarioId;
    }

    public void setUsuarioId(UUID usuarioId) {
        this.usuarioId = usuarioId;
    }

    public UUID getEnderecoId() {
        return enderecoId;
    }

    public void setEnderecoId(UUID enderecoId) {
        this.enderecoId = enderecoId;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof UsuarioEnderecoId other)) return false;
        return Objects.equals(usuarioId, other.usuarioId)
                && Objects.equals(enderecoId, other.enderecoId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(usuarioId, enderecoId);
    }
}

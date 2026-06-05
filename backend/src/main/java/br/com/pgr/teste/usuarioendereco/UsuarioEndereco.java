package br.com.pgr.teste.usuarioendereco;

import br.com.pgr.teste.endereco.Endereco;
import br.com.pgr.teste.usuario.Usuario;
import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.Objects;

@Entity
@Table(name = "usuario_endereco")
public class UsuarioEndereco {

    @EmbeddedId
    private UsuarioEnderecoId id;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("usuarioId")
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("enderecoId")
    @JoinColumn(name = "endereco_id")
    private Endereco endereco;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    public UsuarioEndereco() {}

    public UsuarioEndereco(Usuario usuario, Endereco endereco) {
        this.usuario = usuario;
        this.endereco = endereco;
        this.id = new UsuarioEnderecoId(usuario.getId(), endereco.getId());
    }

    @PrePersist
    void aoCriar() {
        if (criadoEm == null) criadoEm = Instant.now();
    }

    public UsuarioEnderecoId getId() {
        return id;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public Endereco getEndereco() {
        return endereco;
    }

    public Instant getCriadoEm() {
        return criadoEm;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof UsuarioEndereco ue)) return false;
        return id != null && Objects.equals(id, ue.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }
}

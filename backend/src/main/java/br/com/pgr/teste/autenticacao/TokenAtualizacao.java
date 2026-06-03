package br.com.pgr.teste.autenticacao;

import br.com.pgr.teste.usuario.Usuario;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "tokens_atualizacao")
public class TokenAtualizacao {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @Column(name = "hash_token", nullable = false, length = 64, unique = true)
    private String hashToken;

    @Column(name = "expira_em", nullable = false)
    private Instant expiraEm;

    @Column(name = "revogado_em")
    private Instant revogadoEm;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "substituido_por_id")
    private TokenAtualizacao substituidoPor;

    @Column(name = "hash_user_agent", length = 64)
    private String hashUserAgent;

    @Column(name = "hash_ip", length = 64)
    private String hashIp;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    @PrePersist
    void aoCriar() {
        criadoEm = Instant.now();
    }

    public boolean estaAtivo() {
        return revogadoEm == null && Instant.now().isBefore(expiraEm);
    }

    public void revogar() {
        this.revogadoEm = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public void setUsuario(Usuario usuario) {
        this.usuario = usuario;
    }

    public String getHashToken() {
        return hashToken;
    }

    public void setHashToken(String hashToken) {
        this.hashToken = hashToken;
    }

    public Instant getExpiraEm() {
        return expiraEm;
    }

    public void setExpiraEm(Instant expiraEm) {
        this.expiraEm = expiraEm;
    }

    public Instant getRevogadoEm() {
        return revogadoEm;
    }

    public TokenAtualizacao getSubstituidoPor() {
        return substituidoPor;
    }

    public void setSubstituidoPor(TokenAtualizacao substituidoPor) {
        this.substituidoPor = substituidoPor;
    }

    public String getHashUserAgent() {
        return hashUserAgent;
    }

    public void setHashUserAgent(String hashUserAgent) {
        this.hashUserAgent = hashUserAgent;
    }

    public String getHashIp() {
        return hashIp;
    }

    public void setHashIp(String hashIp) {
        this.hashIp = hashIp;
    }

    public Instant getCriadoEm() {
        return criadoEm;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof TokenAtualizacao t)) return false;
        return id != null && Objects.equals(id, t.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }
}

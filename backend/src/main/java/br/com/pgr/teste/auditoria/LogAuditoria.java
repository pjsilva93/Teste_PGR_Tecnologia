package br.com.pgr.teste.auditoria;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "logs_auditoria")
public class LogAuditoria {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "usuario_ator_id")
    private UUID usuarioAtorId;

    @Column(nullable = false, length = 60)
    private String acao;

    @Column(name = "tipo_alvo", length = 50)
    private String tipoAlvo;

    @Column(name = "alvo_id")
    private UUID alvoId;

    @Column(nullable = false)
    private boolean sucesso = true;

    @Column(name = "hash_ip", length = 64)
    private String hashIp;

    @Column(name = "hash_user_agent", length = 64)
    private String hashUserAgent;

    @Column(columnDefinition = "TEXT")
    private String detalhes;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    @PrePersist
    void aoCriar() {
        criadoEm = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getUsuarioAtorId() {
        return usuarioAtorId;
    }

    public void setUsuarioAtorId(UUID usuarioAtorId) {
        this.usuarioAtorId = usuarioAtorId;
    }

    public String getAcao() {
        return acao;
    }

    public void setAcao(String acao) {
        this.acao = acao;
    }

    public String getTipoAlvo() {
        return tipoAlvo;
    }

    public void setTipoAlvo(String tipoAlvo) {
        this.tipoAlvo = tipoAlvo;
    }

    public UUID getAlvoId() {
        return alvoId;
    }

    public void setAlvoId(UUID alvoId) {
        this.alvoId = alvoId;
    }

    public boolean isSucesso() {
        return sucesso;
    }

    public void setSucesso(boolean sucesso) {
        this.sucesso = sucesso;
    }

    public String getHashIp() {
        return hashIp;
    }

    public void setHashIp(String hashIp) {
        this.hashIp = hashIp;
    }

    public String getHashUserAgent() {
        return hashUserAgent;
    }

    public void setHashUserAgent(String hashUserAgent) {
        this.hashUserAgent = hashUserAgent;
    }

    public String getDetalhes() {
        return detalhes;
    }

    public void setDetalhes(String detalhes) {
        this.detalhes = detalhes;
    }

    public Instant getCriadoEm() {
        return criadoEm;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof LogAuditoria l)) return false;
        return id != null && Objects.equals(id, l.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }
}

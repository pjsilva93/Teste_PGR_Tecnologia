package br.com.pgr.teste.auditoria;

import java.nio.charset.StandardCharsets;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.util.HexFormat;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class AuditoriaService {

    private final LogAuditoriaRepository repo;
    private final byte[] chaveHmac;

    public AuditoriaService(
            LogAuditoriaRepository repo,
            @Value("${app.auditoria.hash-secret}") String segredo) {
        if (segredo == null || segredo.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalStateException("AUDIT_HASH_SECRET deve ter ao menos 32 bytes");
        }
        this.repo = repo;
        this.chaveHmac = segredo.getBytes(StandardCharsets.UTF_8);
    }

    @Async
    public void registrar(
            AcaoAuditoria acao,
            UUID usuarioAtorId,
            String tipoAlvo,
            UUID alvoId,
            boolean sucesso,
            String ip,
            String userAgent) {
        LogAuditoria log = new LogAuditoria();
        log.setAcao(acao.name());
        log.setUsuarioAtorId(usuarioAtorId);
        log.setTipoAlvo(tipoAlvo);
        log.setAlvoId(alvoId);
        log.setSucesso(sucesso);
        log.setHashIp(hmac(ip));
        log.setHashUserAgent(hmac(userAgent));
        repo.save(log);
    }

    private String hmac(String entrada) {
        if (entrada == null) return null;
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(chaveHmac, "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(entrada.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}

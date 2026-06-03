package br.com.pgr.teste.autenticacao;

import br.com.pgr.teste.comum.excecao.NegocioException;
import br.com.pgr.teste.seguranca.SegurancaPropriedades;
import br.com.pgr.teste.usuario.Usuario;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TokenAtualizacaoService {

    private static final int BYTES_TOKEN = 32;

    private final TokenAtualizacaoRepository repo;
    private final SegurancaPropriedades props;
    private final SecureRandom random = new SecureRandom();

    public TokenAtualizacaoService(TokenAtualizacaoRepository repo, SegurancaPropriedades props) {
        this.repo = repo;
        this.props = props;
    }

    public record TokenEmitido(String valorBruto, TokenAtualizacao entidade) {}

    public TokenEmitido emitir(Usuario usuario, String userAgent, String ip) {
        byte[] bytes = new byte[BYTES_TOKEN];
        random.nextBytes(bytes);
        String bruto = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        String hash = sha256(bruto);

        TokenAtualizacao token = new TokenAtualizacao();
        token.setUsuario(usuario);
        token.setHashToken(hash);
        token.setExpiraEm(Instant.now().plus(props.jwt().refreshTokenTtl()));
        token.setHashUserAgent(sha256(userAgent));
        token.setHashIp(sha256(ip));
        return new TokenEmitido(bruto, repo.save(token));
    }

    @Transactional
    public TokenEmitido rotacionar(String tokenBruto, String userAgent, String ip) {
        String hash = sha256(tokenBruto);
        TokenAtualizacao existente =
                repo.findByHashToken(hash)
                        .orElseThrow(
                                () ->
                                        new NegocioException(
                                                "Token de atualização inválido",
                                                HttpStatus.UNAUTHORIZED));
        if (!existente.estaAtivo()) {
            repo.revogarTodosDoUsuario(existente.getUsuario().getId());
            throw new NegocioException(
                    "Token reutilizado — sessão revogada", HttpStatus.UNAUTHORIZED);
        }
        existente.revogar();
        TokenEmitido novo = emitir(existente.getUsuario(), userAgent, ip);
        existente.setSubstituidoPor(novo.entidade());
        return novo;
    }

    @Transactional
    public void revogar(String tokenBruto) {
        repo.findByHashToken(sha256(tokenBruto)).ifPresent(TokenAtualizacao::revogar);
    }

    @Transactional
    public void revogarTodos(UUID usuarioId) {
        repo.revogarTodosDoUsuario(usuarioId);
    }

    String sha256(String entrada) {
        if (entrada == null) return null;
        try {
            return HexFormat.of()
                    .formatHex(
                            MessageDigest.getInstance("SHA-256")
                                    .digest(entrada.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}

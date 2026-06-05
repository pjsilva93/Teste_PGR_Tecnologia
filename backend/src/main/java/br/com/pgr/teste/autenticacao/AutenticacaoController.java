package br.com.pgr.teste.autenticacao;

import br.com.pgr.teste.autenticacao.dto.AutenticacaoResposta;
import br.com.pgr.teste.autenticacao.dto.CadastroRequest;
import br.com.pgr.teste.autenticacao.dto.LoginRequest;
import br.com.pgr.teste.comum.excecao.NegocioException;
import br.com.pgr.teste.seguranca.SegurancaPropriedades;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.Duration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/autenticacao")
@Tag(name = "Autenticação", description = "Operações de login, cadastro e refresh de token")
public class AutenticacaoController {

    private static final String COOKIE_REFRESH = "token_atualizacao";

    private final AutenticacaoService autenticacaoService;
    private final SegurancaPropriedades props;

    public AutenticacaoController(
            AutenticacaoService autenticacaoService, SegurancaPropriedades props) {
        this.autenticacaoService = autenticacaoService;
        this.props = props;
    }

    @PostMapping("/login")
    @Operation(
            summary = "Realiza login",
            description = "Retorna access token e seta cookie de refresh")
    public ResponseEntity<AutenticacaoResposta> login(
            @Valid @RequestBody LoginRequest req, HttpServletRequest http) {
        var r = autenticacaoService.login(req, http.getHeader("User-Agent"), ipCliente(http));
        return ResponseEntity.ok()
                .header(
                        HttpHeaders.SET_COOKIE,
                        criarCookieRefresh(r.refreshBruto(), props.jwt().refreshTokenTtl())
                                .toString())
                .body(new AutenticacaoResposta(r.accessToken(), "Bearer", r.expiraEm()));
    }

    @PostMapping("/cadastro")
    @Operation(summary = "Cadastra novo usuário")
    public ResponseEntity<AutenticacaoResposta> cadastrar(
            @Valid @RequestBody CadastroRequest req, HttpServletRequest http) {
        var r = autenticacaoService.cadastrar(req, http.getHeader("User-Agent"), ipCliente(http));
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(
                        HttpHeaders.SET_COOKIE,
                        criarCookieRefresh(r.refreshBruto(), props.jwt().refreshTokenTtl())
                                .toString())
                .body(new AutenticacaoResposta(r.accessToken(), "Bearer", r.expiraEm()));
    }

    @PostMapping("/atualizar")
    @Operation(summary = "Renova access token usando cookie de refresh")
    public ResponseEntity<AutenticacaoResposta> atualizar(
            @CookieValue(value = COOKIE_REFRESH, required = false) String refresh,
            HttpServletRequest http) {
        if (refresh == null || refresh.isBlank()) {
            throw new NegocioException("Não autenticado", HttpStatus.UNAUTHORIZED);
        }
        var r =
                autenticacaoService.atualizar(
                        refresh, http.getHeader("User-Agent"), ipCliente(http));
        return ResponseEntity.ok()
                .header(
                        HttpHeaders.SET_COOKIE,
                        criarCookieRefresh(r.refreshBruto(), props.jwt().refreshTokenTtl())
                                .toString())
                .body(new AutenticacaoResposta(r.accessToken(), "Bearer", r.expiraEm()));
    }

    @PostMapping("/sair")
    @Operation(summary = "Encerra sessão e revoga token de refresh")
    public ResponseEntity<Void> sair(
            @CookieValue(value = COOKIE_REFRESH, required = false) String refresh) {
        if (refresh != null) autenticacaoService.sair(refresh);
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, criarCookieRefresh("", Duration.ZERO).toString())
                .build();
    }

    private ResponseCookie criarCookieRefresh(String token, Duration ttl) {
        return ResponseCookie.from(COOKIE_REFRESH, token)
                .httpOnly(true)
                .secure(props.cookie().secure())
                .sameSite("Strict")
                .path("/")
                .maxAge(ttl)
                .build();
    }

    private String ipCliente(HttpServletRequest req) {
        String xff = req.getHeader("X-Forwarded-For");
        return (xff != null && !xff.isBlank()) ? xff.split(",")[0].trim() : req.getRemoteAddr();
    }
}

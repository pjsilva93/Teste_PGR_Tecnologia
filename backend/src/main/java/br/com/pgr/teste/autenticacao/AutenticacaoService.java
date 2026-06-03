package br.com.pgr.teste.autenticacao;

import br.com.pgr.teste.auditoria.AcaoAuditoria;
import br.com.pgr.teste.auditoria.AuditoriaService;
import br.com.pgr.teste.autenticacao.dto.CadastroRequest;
import br.com.pgr.teste.autenticacao.dto.LoginRequest;
import br.com.pgr.teste.comum.excecao.NegocioException;
import br.com.pgr.teste.seguranca.JwtService;
import br.com.pgr.teste.usuario.Papel;
import br.com.pgr.teste.usuario.Usuario;
import br.com.pgr.teste.usuario.UsuarioRepository;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AutenticacaoService {

    private static final String HASH_DUMMY =
            "{bcrypt}$2a$12$abcdefghijklmnopqrstuv.dummyhashtoequalizetimingFakeXY";

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final TokenAtualizacaoService tokenAtualizacaoService;
    private final AuditoriaService auditoriaService;

    public AutenticacaoService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            TokenAtualizacaoService tokenAtualizacaoService,
            AuditoriaService auditoriaService) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.tokenAtualizacaoService = tokenAtualizacaoService;
        this.auditoriaService = auditoriaService;
    }

    public record ResultadoAutenticacao(String accessToken, long expiraEm, String refreshBruto) {}

    @Transactional
    public ResultadoAutenticacao login(LoginRequest req, String userAgent, String ip) {
        Optional<Usuario> opt = usuarioRepository.findByEmailIgnoreCase(req.email());
        if (opt.isEmpty()) {
            passwordEncoder.matches(req.senha(), HASH_DUMMY);
            auditoriaService.registrar(
                    AcaoAuditoria.LOGIN_FALHA, null, null, null, false, ip, userAgent);
            throw new NegocioException("Credenciais inválidas", HttpStatus.UNAUTHORIZED);
        }
        Usuario usuario = opt.get();
        if (!passwordEncoder.matches(req.senha(), usuario.getSenhaHash())) {
            auditoriaService.registrar(
                    AcaoAuditoria.LOGIN_FALHA,
                    usuario.getId(),
                    null,
                    null,
                    false,
                    ip,
                    userAgent);
            throw new NegocioException("Credenciais inválidas", HttpStatus.UNAUTHORIZED);
        }
        return emitirTokens(usuario, userAgent, ip, AcaoAuditoria.LOGIN_SUCESSO);
    }

    @Transactional
    public ResultadoAutenticacao cadastrar(CadastroRequest req, String userAgent, String ip) {
        if (usuarioRepository.existsByEmailIgnoreCase(req.email())) {
            throw new NegocioException("Email já cadastrado", HttpStatus.CONFLICT);
        }
        Usuario u = new Usuario();
        u.setNome(req.nome());
        u.setEmail(req.email().toLowerCase());
        u.setSenhaHash(passwordEncoder.encode(req.senha()));
        u.setPapel(Papel.USER);
        usuarioRepository.save(u);
        return emitirTokens(u, userAgent, ip, AcaoAuditoria.CADASTRO);
    }

    @Transactional
    public ResultadoAutenticacao atualizar(String refreshBruto, String userAgent, String ip) {
        var novo = tokenAtualizacaoService.rotacionar(refreshBruto, userAgent, ip);
        String access = jwtService.emitirAccessToken(novo.entidade().getUsuario());
        auditoriaService.registrar(
                AcaoAuditoria.ATUALIZACAO_TOKEN,
                novo.entidade().getUsuario().getId(),
                null,
                null,
                true,
                ip,
                userAgent);
        return new ResultadoAutenticacao(
                access, jwtService.getAccessTtl().toSeconds(), novo.valorBruto());
    }

    @Transactional
    public void sair(String refreshBruto) {
        tokenAtualizacaoService.revogar(refreshBruto);
    }

    private ResultadoAutenticacao emitirTokens(
            Usuario u, String userAgent, String ip, AcaoAuditoria acao) {
        String access = jwtService.emitirAccessToken(u);
        var refresh = tokenAtualizacaoService.emitir(u, userAgent, ip);
        auditoriaService.registrar(acao, u.getId(), null, null, true, ip, userAgent);
        return new ResultadoAutenticacao(
                access, jwtService.getAccessTtl().toSeconds(), refresh.valorBruto());
    }
}

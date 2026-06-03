package br.com.pgr.teste.seguranca;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.Refill;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@ConditionalOnProperty(
        name = "app.limite-taxa.enabled",
        havingValue = "true",
        matchIfMissing = true)
public class LimiteTaxaFilter extends OncePerRequestFilter {

    private final List<LimiteTaxaConfig.Limite> limites;
    private final ConcurrentHashMap<String, Bucket> baldes = new ConcurrentHashMap<>();

    public LimiteTaxaFilter(List<LimiteTaxaConfig.Limite> limitesTaxa) {
        this.limites = limitesTaxa;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws IOException, ServletException {
        Optional<LimiteTaxaConfig.Limite> aplicavel =
                limites.stream()
                        .filter(l -> req.getRequestURI().startsWith(l.padrao()))
                        .findFirst();

        if (aplicavel.isPresent()) {
            String chave = ipCliente(req) + ":" + aplicavel.get().padrao();
            Bucket balde =
                    baldes.computeIfAbsent(
                            chave,
                            k ->
                                    Bucket.builder()
                                            .addLimit(
                                                    Bandwidth.classic(
                                                            aplicavel.get().capacidade(),
                                                            Refill.intervally(
                                                                    aplicavel.get().capacidade(),
                                                                    aplicavel.get().intervalo())))
                                            .build());
            if (!balde.tryConsume(1)) {
                res.setStatus(429);
                res.setHeader(
                        "Retry-After", String.valueOf(aplicavel.get().intervalo().toSeconds()));
                res.setContentType("application/json;charset=UTF-8");
                res.getWriter()
                        .write(
                                "{\"mensagem\":\"Muitas tentativas. Tente novamente em instantes.\"}");
                return;
            }
        }
        chain.doFilter(req, res);
    }

    private String ipCliente(HttpServletRequest req) {
        String xff = req.getHeader("X-Forwarded-For");
        return (xff != null && !xff.isBlank()) ? xff.split(",")[0].trim() : req.getRemoteAddr();
    }
}

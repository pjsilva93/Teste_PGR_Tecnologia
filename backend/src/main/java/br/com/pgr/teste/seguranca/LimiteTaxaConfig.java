package br.com.pgr.teste.seguranca;

import java.time.Duration;
import java.util.List;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConditionalOnProperty(
        name = "app.limite-taxa.enabled",
        havingValue = "true",
        matchIfMissing = true)
public class LimiteTaxaConfig {

    public record Limite(String padrao, int capacidade, Duration intervalo) {}

    @Bean
    List<Limite> limitesTaxa() {
        return List.of(
                new Limite("/autenticacao/login", 5, Duration.ofMinutes(1)),
                new Limite("/autenticacao/cadastro", 3, Duration.ofMinutes(1)),
                new Limite("/autenticacao/atualizar", 60, Duration.ofMinutes(1)),
                new Limite("/cep/", 30, Duration.ofMinutes(1)));
    }
}

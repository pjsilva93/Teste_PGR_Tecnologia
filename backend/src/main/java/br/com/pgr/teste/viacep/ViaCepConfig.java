package br.com.pgr.teste.viacep;

import com.github.benmanes.caffeine.cache.Caffeine;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.CacheManager;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

@Configuration
public class ViaCepConfig {

    @Bean
    RestClient viaCepRestClient(@Value("${app.viacep.base-url}") String baseUrl) {
        SimpleClientHttpRequestFactory f = new SimpleClientHttpRequestFactory();
        f.setConnectTimeout(3000);
        f.setReadTimeout(5000);
        return RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(f)
                .defaultHeader("Accept", "application/json")
                .build();
    }

    @Bean
    CacheManager cacheManager() {
        CaffeineCacheManager mgr = new CaffeineCacheManager("viacep");
        mgr.setCaffeine(
                Caffeine.newBuilder().expireAfterWrite(Duration.ofHours(1)).maximumSize(10_000));
        return mgr;
    }
}

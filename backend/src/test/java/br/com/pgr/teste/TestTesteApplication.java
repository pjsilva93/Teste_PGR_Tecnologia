package br.com.pgr.teste;

import org.springframework.boot.SpringApplication;

public class TestTesteApplication {

    public static void main(String[] args) {
        SpringApplication.from(TesteApplication::main)
                .with(TestcontainersConfiguration.class)
                .run(args);
    }
}

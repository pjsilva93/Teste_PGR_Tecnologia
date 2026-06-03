package br.com.pgr.teste.autenticacao.dto;

public record AutenticacaoResposta(String accessToken, String tokenType, long expiraEm) {}

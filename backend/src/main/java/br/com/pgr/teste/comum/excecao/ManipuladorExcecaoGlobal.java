package br.com.pgr.teste.comum.excecao;

import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.resource.NoResourceFoundException;

@RestControllerAdvice
public class ManipuladorExcecaoGlobal {

    private static final Logger log = LoggerFactory.getLogger(ManipuladorExcecaoGlobal.class);

    @ExceptionHandler(NegocioException.class)
    ResponseEntity<ApiErro> handleNegocio(NegocioException ex, HttpServletRequest req) {
        return ResponseEntity.status(ex.getStatus())
                .body(ApiErro.de(ex.getStatus(), ex.getMessage(), req.getRequestURI()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ApiErro> handleValidacao(
            MethodArgumentNotValidException ex, HttpServletRequest req) {
        List<ApiErro.ErroDeCampo> campos =
                ex.getBindingResult().getFieldErrors().stream()
                        .map(f -> new ApiErro.ErroDeCampo(f.getField(), f.getDefaultMessage()))
                        .toList();
        return ResponseEntity.badRequest()
                .body(
                        ApiErro.deComCampos(
                                HttpStatus.BAD_REQUEST,
                                "Dados inválidos",
                                req.getRequestURI(),
                                campos));
    }

    @ExceptionHandler(AccessDeniedException.class)
    ResponseEntity<ApiErro> handleAcesso(HttpServletRequest req) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(ApiErro.de(HttpStatus.FORBIDDEN, "Acesso negado", req.getRequestURI()));
    }

    @ExceptionHandler(AuthenticationException.class)
    ResponseEntity<ApiErro> handleAutenticacao(HttpServletRequest req) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiErro.de(HttpStatus.UNAUTHORIZED, "Não autenticado", req.getRequestURI()));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<ApiErro> handleIntegridade(HttpServletRequest req) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(ApiErro.de(HttpStatus.CONFLICT, "Conflito de dados", req.getRequestURI()));
    }

    @ExceptionHandler(NoResourceFoundException.class)
    ResponseEntity<ApiErro> handleNaoEncontrado(HttpServletRequest req) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(
                        ApiErro.de(
                                HttpStatus.NOT_FOUND,
                                "Recurso não encontrado",
                                req.getRequestURI()));
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<ApiErro> handleGenerico(Exception ex, HttpServletRequest req) {
        log.error("Erro não tratado em {}: {}", req.getRequestURI(), ex.getMessage(), ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(
                        ApiErro.de(
                                HttpStatus.INTERNAL_SERVER_ERROR,
                                "Erro interno",
                                req.getRequestURI()));
    }
}

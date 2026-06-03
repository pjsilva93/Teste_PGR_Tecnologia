package br.com.pgr.teste.autenticacao;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TokenAtualizacaoRepository extends JpaRepository<TokenAtualizacao, UUID> {

    Optional<TokenAtualizacao> findByHashToken(String hashToken);

    @Modifying
    @Query(
            "UPDATE TokenAtualizacao t SET t.revogadoEm = CURRENT_TIMESTAMP"
                    + " WHERE t.usuario.id = :usuarioId AND t.revogadoEm IS NULL")
    int revogarTodosDoUsuario(@Param("usuarioId") UUID usuarioId);
}

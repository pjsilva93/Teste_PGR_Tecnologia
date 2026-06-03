package br.com.pgr.teste.auditoria;

import br.com.pgr.teste.auditoria.dto.LogAuditoriaResposta;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface AuditoriaMapper {

    LogAuditoriaResposta paraResposta(LogAuditoria log);
}

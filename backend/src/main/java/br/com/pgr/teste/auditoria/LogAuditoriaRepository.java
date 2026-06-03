package br.com.pgr.teste.auditoria;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface LogAuditoriaRepository
        extends JpaRepository<LogAuditoria, UUID>, JpaSpecificationExecutor<LogAuditoria> {}

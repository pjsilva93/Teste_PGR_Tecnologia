package br.com.pgr.teste.comum.validacao;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Documented
@Constraint(validatedBy = SenhaForteValidador.class)
@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
public @interface SenhaForte {

    String message() default
            "A senha deve ter no mínimo 8 caracteres, incluindo 1 maiúscula, 1 minúscula e 1 caractere especial";

    /**
     * Quando {@code true}, valores {@code null} ou em branco passam na validação — útil em
     * formulários de atualização parcial (DTOs onde a senha só é validada se vier preenchida).
     */
    boolean opcional() default false;

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}

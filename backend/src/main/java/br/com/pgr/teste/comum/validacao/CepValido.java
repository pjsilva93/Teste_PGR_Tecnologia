package br.com.pgr.teste.comum.validacao;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Documented
@Constraint(validatedBy = CepValidoValidador.class)
@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
public @interface CepValido {

    String message() default "CEP deve conter 8 dígitos numéricos";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}

package br.com.pgr.teste.comum.validacao;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class CepValidoValidador implements ConstraintValidator<CepValido, String> {

    @Override
    public boolean isValid(String valor, ConstraintValidatorContext ctx) {
        if (valor == null) return false;
        return valor.replaceAll("\\D", "").matches("^[0-9]{8}$");
    }
}

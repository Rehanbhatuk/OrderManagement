package com.example.demo.common.exceptions;


import com.example.demo.common.dto.FieldError;
import lombok.Data;

import java.util.List;
@Data
public class RestParameterInvalidException extends RuntimeException {

    private List<FieldError> errors;

    public RestParameterInvalidException(List<FieldError> errors) {
        super("Invalid request parameters");
        this.errors = errors;
    }


}

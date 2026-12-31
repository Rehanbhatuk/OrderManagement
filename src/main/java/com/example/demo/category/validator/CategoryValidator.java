package com.example.demo.category.validator;

import com.example.demo.category.entity.Category;
import com.example.demo.common.dto.FieldError;
import com.example.demo.common.exceptions.RestParameterInvalidException;
import org.apache.commons.lang3.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.MessageSource;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Component
public class CategoryValidator {
    @Autowired
    private MessageSource messageSource;

    public void categoryValidator(Category category){
        List<FieldError> errors = new ArrayList<>();
        String categoryName = category.getCategoryName();
        if (StringUtils.isBlank(categoryName) || !StringUtils.isAlphanumericSpace(categoryName)){
            FieldError fieldError = new FieldError();
            fieldError.setKey("CategoryName");
            fieldError.setErrorMessage(messageSource.getMessage("category.invalid.categoryName",null, Locale.getDefault()));

            errors.add(fieldError);
        }

        if (!errors.isEmpty()){
            throw new RestParameterInvalidException(errors);
        }
    }
}

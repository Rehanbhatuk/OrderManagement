package com.example.demo.category;

import com.example.demo.category.CategoryService;
import com.example.demo.category.Category;
import com.example.demo.category.CategoryJdbcDao;
import com.example.demo.category.CategoryValidator;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CategoryController {

    private static final Logger log = LoggerFactory.getLogger(CategoryController.class);

    @Autowired
    private CategoryService categoryService;

    @Autowired
    private CategoryJdbcDao categoryJdbcDao;

    @Autowired
    private CategoryValidator categoryValidator;

    @PostMapping("/add/category")
    public void addCategory(@Valid @RequestBody Category category) {

        log.info("Received request to add a new category");

        log.debug("Validating category details");
        categoryValidator.categoryValidator(category);

        log.info("Category validation successful");
        log.debug("Calling CategoryService to save category");

        categoryService.addCategory(category);

        log.info("Category added successfully");

    }
}
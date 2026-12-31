package com.example.demo.category.service;

import com.example.demo.category.entity.Category;
import com.example.demo.category.repo.CategoryRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class CategoryService {

    @Autowired
    private CategoryRepo categoryRepo;

    public void addCategory(Category category){
        categoryRepo.save(category);
    }

    public Boolean isCategoryExists(int categoryId){
        Category category = categoryRepo.findById(categoryId).orElse(null);

        if(category == null){
            return false;
        }

        return true;
    }
}

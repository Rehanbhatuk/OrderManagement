package com.example.demo.category.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name="categories")
@Data
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "category_id")
    int categoryId;
    @Column(name="category_name")
    String categoryName;
    @Column(name="description")
    String description;
    @Column(name="status")
    String activeStatus;

    public Category(String categoryName, String description, String activeStatus){
        this.categoryName =  categoryName;
        this.description = description;
        this.activeStatus = activeStatus;
    }

    public Category(){

    }

}


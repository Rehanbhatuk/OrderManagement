package com.example.demo.product.service;

import com.example.demo.product.entity.Product;
import com.example.demo.product.repo.ProductRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductService {

    @Autowired
    private ProductRepo productRepo;



    public void addProduct(Product product) {

        productRepo.save(product);

    }



    public void updateStock(int productId, int newStock) {

        Product product = productRepo.findById(productId).orElse(null);

        if (product != null) {
            product.setStockQuantity(newStock);
            productRepo.save(product);
        }

    }



    public Product getProductByName(String productName) {

        List<Product> products = productRepo.findByProductName(productName);

        if (products.size() == 1) {
            return products.get(0);
        }

        return null;

    }



    public Product getProductById(int productId) {

        return productRepo.findById(productId).orElse(null);

    }



    public List<Product> getSameCategoryProducts(int categoryId) {

        return productRepo.findByCategoryId(categoryId);

    }



    public List<Product> getProductsBetweenPrice(double fromPrice, double toPrice) {

        return productRepo.findByPriceBetween(fromPrice, toPrice);

    }



    public Double getProductPriceById(int productId) {

        Product product = productRepo.findById(productId).orElse(null);

        if (product != null) {
            return product.getPrice();
        }

        return null;

    }



    public boolean isProductNameExists(String productName) {

        return productRepo.existsByProductName(productName);

    }

}
package com.example.saas.billing;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class SaasBillingApplication {
    public static void main(String[] args) {
        SpringApplication.run(SaasBillingApplication.class, args);
    }
}

package com.vsexpense.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        final String securitySchemeName = "BearerAuth";

        return new OpenAPI()
                .info(new Info()
                        .title("VS Expense Manager API")
                        .version("1.0.0")
                        .description("REST API for VS Expense Manager - Universal Shared Living & Room Expense Management Platform. A product of VSFreedomSolutions. All rights reserved.")
                        .contact(new Contact()
                                .name("VSFreedomSolutions Support")
                                .email("vsfreedomsolution@gmail.com")
                                .url("https://vsfreedomsolutions.com"))
                        .license(new License().name("VSFreedomSolutions Commercial License").url("https://vsfreedomsolutions.com/license")))
                .addSecurityItem(new SecurityRequirement().addList(securitySchemeName))
                .components(new Components()
                        .addSecuritySchemes(securitySchemeName,
                                new SecurityScheme()
                                        .name(securitySchemeName)
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")
                                        .description("Enter your JWT token obtained from `/api/auth/login`")));
    }
}

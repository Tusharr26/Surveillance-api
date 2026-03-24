package com.aneka.alerts;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@OpenAPIDefinition(
	info = @Info(
		title = "AI Surveillance Alert System API",
		version = "1.0",
		description = "RESTful APIs for AI Surveillance Alerts"
	)
)
public class AiSurveillanceAlertsApplication {

	public static void main(String[] args) {
		SpringApplication.run(AiSurveillanceAlertsApplication.class, args);
	}

}

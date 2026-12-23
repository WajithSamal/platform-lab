package com.platformlab.api.counter;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateCounterRequest(
		@NotBlank(message = "Name must not be blank")
		@Size(max = 100, message = "Name must be at most 100 characters")
		String name) {
}
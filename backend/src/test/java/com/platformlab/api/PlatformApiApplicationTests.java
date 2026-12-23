package com.platformlab.api;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
		"spring.datasource.url=jdbc:h2:mem:counters;MODE=PostgreSQL;NON_KEYWORDS=COUNT;DB_CLOSE_DELAY=-1",
		"spring.datasource.driver-class-name=org.h2.Driver",
		"spring.datasource.username=sa",
		"spring.datasource.password="
})
class PlatformApiApplicationTests {
	@Autowired
	private MockMvc mockMvc;

	@Test
	void counterCanBeCreatedListedIncrementedResetAndDeleted() throws Exception {
		String location = mockMvc.perform(post("/api/counters")
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"name\":\"visits\"}"))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.name").value("visits"))
				.andExpect(jsonPath("$.count").value(0))
				.andReturn().getResponse().getHeader("Location");
		String counterId = location.substring(location.lastIndexOf('/') + 1);

		mockMvc.perform(get("/api/counters"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].name").value("visits"))
				.andExpect(jsonPath("$[0].id").value(Long.parseLong(counterId)));

		mockMvc.perform(post("/api/counters/{id}/increment", counterId))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.count").value(1));

		mockMvc.perform(post("/api/counters/{id}/reset", counterId))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.count").value(0));

		mockMvc.perform(delete("/api/counters/{id}", counterId))
				.andExpect(status().isNoContent());

		mockMvc.perform(get("/api/counters"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$").isEmpty());
	}

	@Test
	void rejectsBlankNamesAndReturnsNotFoundForUnknownCounters() throws Exception {
		mockMvc.perform(post("/api/counters")
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"name\":\"  \"}"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors.name").exists());

		mockMvc.perform(post("/api/counters/{id}/increment", 999999L))
				.andExpect(status().isNotFound());

		mockMvc.perform(post("/api/counters/{id}/reset", 999999L))
				.andExpect(status().isNotFound());

		mockMvc.perform(delete("/api/counters/{id}", 999999L))
				.andExpect(status().isNotFound());
	}

}

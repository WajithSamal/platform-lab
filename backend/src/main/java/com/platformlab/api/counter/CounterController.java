package com.platformlab.api.counter;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/counters")
public class CounterController {
	private final CounterService counterService;

	public CounterController(CounterService counterService) {
		this.counterService = counterService;
	}

	@PostMapping
	public ResponseEntity<CounterResponse> create(@Valid @RequestBody CreateCounterRequest request) {
		CounterResponse counter = counterService.create(request.name());
		return ResponseEntity.created(URI.create("/api/counters/" + counter.id())).body(counter);
	}

	@GetMapping
	public List<CounterResponse> findAll() {
		return counterService.findAll();
	}

	@PostMapping("/{id}/increment")
	public CounterResponse increment(@PathVariable long id) {
		return counterService.increment(id);
	}

	@PostMapping("/{id}/reset")
	public CounterResponse reset(@PathVariable long id) {
		return counterService.reset(id);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable long id) {
		counterService.delete(id);
		return ResponseEntity.noContent().build();
	}
}
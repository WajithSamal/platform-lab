package com.platformlab.api.counter;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CounterService {
	private final CounterRepository counterRepository;

	public CounterService(CounterRepository counterRepository) {
		this.counterRepository = counterRepository;
	}

	@Transactional
	public CounterResponse create(String name) {
		Counter counter = counterRepository.save(new Counter(name.trim()));
		return CounterResponse.from(counter);
	}

	@Transactional(readOnly = true)
	public List<CounterResponse> findAll() {
		return counterRepository.findAllByOrderByIdAsc().stream()
				.map(CounterResponse::from)
				.toList();
	}

	@Transactional
	public CounterResponse increment(long id) {
		if (counterRepository.incrementCount(id) == 0) {
			throw new CounterNotFoundException(id);
		}
		return findById(id);
	}

	@Transactional
	public CounterResponse reset(long id) {
		if (counterRepository.resetCount(id) == 0) {
			throw new CounterNotFoundException(id);
		}
		return findById(id);
	}

	@Transactional
	public void delete(long id) {
		if (counterRepository.deleteCounter(id) == 0) {
			throw new CounterNotFoundException(id);
		}
	}

	private CounterResponse findById(long id) {
		return counterRepository.findById(id)
				.map(CounterResponse::from)
				.orElseThrow(() -> new CounterNotFoundException(id));
	}
}
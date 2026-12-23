package com.platformlab.api.counter;

public record CounterResponse(Long id, String name, long count) {
	static CounterResponse from(Counter counter) {
		return new CounterResponse(counter.getId(), counter.getName(), counter.getCount());
	}
}
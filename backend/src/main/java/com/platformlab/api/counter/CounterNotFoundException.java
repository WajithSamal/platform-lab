package com.platformlab.api.counter;

public class CounterNotFoundException extends RuntimeException {
	public CounterNotFoundException(long id) {
		super("Counter with id " + id + " was not found");
	}
}
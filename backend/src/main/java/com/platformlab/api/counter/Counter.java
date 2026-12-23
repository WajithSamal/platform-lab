package com.platformlab.api.counter;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "counters")
public class Counter {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 100)
	private String name;

	@Column(name = "count", nullable = false)
	private long count;

	protected Counter() {
	}

	public Counter(String name) {
		this.name = name;
		this.count = 0;
	}

	public Long getId() {
		return id;
	}

	public String getName() {
		return name;
	}

	public long getCount() {
		return count;
	}
}
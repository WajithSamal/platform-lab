package com.platformlab.api.counter;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CounterRepository extends JpaRepository<Counter, Long> {

	List<Counter> findAllByOrderByIdAsc();

	@Modifying(clearAutomatically = true, flushAutomatically = true)
	@Query("update Counter c set c.count = c.count + 1 where c.id = :id")
	int incrementCount(@Param("id") long id);

	@Modifying(clearAutomatically = true, flushAutomatically = true)
	@Query("update Counter c set c.count = 0 where c.id = :id")
	int resetCount(@Param("id") long id);

	@Modifying(clearAutomatically = true, flushAutomatically = true)
	@Query("delete from Counter c where c.id = :id")
	int deleteCounter(@Param("id") long id);
}
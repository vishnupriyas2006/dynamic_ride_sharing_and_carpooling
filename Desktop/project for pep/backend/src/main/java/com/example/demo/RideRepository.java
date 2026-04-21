package com.example.demo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface RideRepository extends JpaRepository<Ride, Long> {

    // Case-insensitive search for fromCity, toCity, and exact date match
    List<Ride> findByFromCityIgnoreCaseAndToCityIgnoreCaseAndRideDate(String fromCity, String toCity,
            LocalDate rideDate);
}

package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.*;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/rides")
public class RideController {

    @Autowired
    private RideRepository rideRepository;

    @GetMapping
    public List<Ride> getAllRides() {
        return rideRepository.findAll();
    }

    @PostMapping
    public Ride postRide(@RequestBody Ride ride) {
        try {
            System.out.println("===== Incoming Ride Data =====");
            System.out.println("From: " + ride.getFromCity());
            System.out.println("To: " + ride.getToCity());
            System.out.println("Date: " + ride.getRideDate());
            System.out.println("Time: " + ride.getRideTime());
            System.out.println("Seats: " + ride.getAvailableSeats());
            System.out.println("Price: " + ride.getPrice());
            System.out.println("BaseFare: " + ride.getBaseFare());
            System.out.println("PricePerKm: " + ride.getPricePerKm());
            System.out.println("DistanceKm: " + ride.getDistanceKm());

            return rideRepository.save(ride);

        } catch (Exception e) {
            e.printStackTrace();
            throw e;
        }
    }

    @GetMapping("/search")
    public List<Ride> searchRides(
            @RequestParam String from,
            @RequestParam String to,
            @RequestParam String date) {

        try {
            // Trim inputs and parse date safely
            String trimmedFrom = from.trim();
            String trimmedTo = to.trim();
            LocalDate rideDate = LocalDate.parse(date);

            System.out.println("Searching rides from: " + trimmedFrom + " to: " + trimmedTo + " on: " + rideDate);

            return rideRepository.findByFromCityIgnoreCaseAndToCityIgnoreCaseAndRideDate(
                    trimmedFrom, trimmedTo, rideDate);
        } catch (DateTimeParseException e) {
            System.err.println("Invalid date format: " + date);
            return Collections.emptyList();
        }
    }
}

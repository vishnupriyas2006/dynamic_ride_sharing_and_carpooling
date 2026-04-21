package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin
public class BookingController {

    @Autowired
    private RideRepository rideRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private EmailService emailService;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/bookings")
    public ResponseEntity<?> bookRide(@RequestBody BookingRequest request) {

        System.out.println("Booking request received");
        System.out.println("Ride ID: " + request.getRideId());
        System.out.println("Passenger: " + request.getPassenger());
        System.out.println("Seats: " + request.getSeats());

        Ride ride = rideRepository.findById(request.getRideId())
                .orElseThrow(() -> new RuntimeException("Ride not found"));

        if (ride.getAvailableSeats() < request.getSeats()) {
            return ResponseEntity.badRequest().body("Not enough seats");
        }

        ride.setAvailableSeats(ride.getAvailableSeats() - request.getSeats());
        rideRepository.save(ride);

        Booking booking = new Booking();
        booking.setRide(ride);
        booking.setPassenger(request.getPassenger());
        booking.setSeats(request.getSeats());
        booking.setStatus("PENDING");

        // ✅ SAVE NEW DATA
        booking.setPickupPoint(request.getPickupPoint());
        booking.setDropPoint(request.getDropPoint());
        booking.setTotalAmount(request.getTotalAmount());

        booking.setDriverName(request.getDriverName());
        booking.setFromCity(request.getFromCity());
        booking.setToCity(request.getToCity());
        booking.setRideDate(request.getRideDate());

        bookingRepository.save(booking);

        return ResponseEntity.ok("Booking successful");
    }

    @GetMapping("/bookings")
    public ResponseEntity<?> getPassengerBookings(@RequestParam String passenger) {
        return ResponseEntity.ok(
                bookingRepository.findByPassenger(passenger));
    }

    @GetMapping("/bookings/driver")
    public ResponseEntity<?> getDriverBookings(@RequestParam String driver) {
        return ResponseEntity.ok(
                bookingRepository.findByDriverName(driver));
    }

    @PutMapping("/bookings/{id}/accept")
    public ResponseEntity<?> acceptBooking(@PathVariable Long id) {

        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        booking.setStatus("ACCEPTED");
        bookingRepository.save(booking);

        // GET PASSENGER EMAIL FROM DATABASE
        User passenger = userRepository
                .findByUsername(booking.getPassenger())
                .orElse(null);

        if (passenger != null) {
            emailService.sendBookingAcceptedEmail(
                    passenger.getEmail(),
                    booking);
        }

        return ResponseEntity.ok("Booking accepted");
    }

    @PutMapping("/bookings/{id}/cancel")
    public ResponseEntity<?> cancelBooking(@PathVariable Long id) {

        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        booking.setStatus("CANCELLED");
        bookingRepository.save(booking);

        // GET PASSENGER EMAIL FROM DATABASE
        User passenger = userRepository
                .findByUsername(booking.getPassenger())
                .orElse(null);

        if (passenger != null) {
            emailService.sendBookingCancelledEmail(
                    passenger.getEmail(),
                    booking);
        }

        return ResponseEntity.ok("Booking cancelled");
    }

    @PutMapping("/bookings/passenger-cancel/{id}")
    public ResponseEntity<?> passengerCancelBooking(@PathVariable Long id) {

        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        booking.setStatus("CANCELLED");
        bookingRepository.save(booking);

        // get driver email
        User driver = userRepository
                .findByUsername(booking.getDriverName())
                .orElse(null);

        if (driver != null) {
            emailService.sendPassengerCancelledEmail(
                    driver.getEmail(),
                    booking);
        }

        return ResponseEntity.ok("Booking cancelled by passenger");
    }
}
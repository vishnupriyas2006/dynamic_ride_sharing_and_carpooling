package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    // EXISTING METHOD (DO NOT CHANGE)
    public void sendCredentials(String email, String username, String password) {

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("your_email@gmail.com");
            message.setTo(email);
            message.setSubject("Registration Successful - RideShare Credentials");
            message.setText(
                    "Welcome to RideShare!\n\n" +
                            "Your Username: " + username + "\n" +
                            "Your Password: " + password + "\n\n" +
                            "Please login and change your password immediately.");

            mailSender.send(message);
            System.out.println("Email sent successfully to " + email);

        } catch (Exception e) {
            System.out.println("Email sending failed. Printing instead:");
            System.out.println("To: " + email);
            System.out.println("Username: " + username);
            System.out.println("Password: " + password);
        }
    }

    // ===============================
    // NEW METHOD 1 : BOOKING ACCEPTED
    // ===============================
    public void sendBookingAcceptedEmail(String email, Booking booking) {

        try {
            SimpleMailMessage message = new SimpleMailMessage();

            message.setFrom("your_email@gmail.com");
            message.setTo(email);
            message.setSubject("Ride Booking Accepted - Complete Payment");

            message.setText(
                    "Dear " + booking.getPassenger() + ",\n\n" +

                            "Great news! The driver has accepted your ride booking.\n\n" +

                            "Ride Details:\n" +
                            "Driver: " + booking.getDriverName() + "\n" +
                            "From: " + booking.getFromCity() + "\n" +
                            "To: " + booking.getToCity() + "\n" +
                            "Date: " + booking.getRideDate() + "\n" +
                            "Pickup: " + booking.getPickupPoint() + "\n" +
                            "Drop: " + booking.getDropPoint() + "\n" +
                            "Seats: " + booking.getSeats() + "\n" +
                            "Fare: ₹" + booking.getTotalAmount() + "\n\n" +

                            "Please login to your dashboard and complete the payment.\n\n" +

                            "Thank you for using Smart Ride Sharing!\n\n" +

                            "Best Regards,\n" +
                            "Smart Ride Sharing Team");

            mailSender.send(message);

            System.out.println("Booking acceptance email sent to " + email);

        } catch (Exception e) {
            System.out.println("Failed to send booking acceptance email.");
        }
    }

    // ===============================
    // NEW METHOD 2 : BOOKING CANCELLED
    // ===============================
    public void sendBookingCancelledEmail(String email, Booking booking) {

        try {
            SimpleMailMessage message = new SimpleMailMessage();

            message.setFrom("your_email@gmail.com");
            message.setTo(email);
            message.setSubject("Ride Cancellation Notice");

            message.setText(
                    "Dear " + booking.getPassenger() + ",\n\n" +

                            "We regret to inform you that your ride has been cancelled by the driver.\n\n" +

                            "Ride Details:\n" +
                            "From: " + booking.getFromCity() + "\n" +
                            "To: " + booking.getToCity() + "\n" +
                            "Date: " + booking.getRideDate() + "\n" +
                            "Pickup: " + booking.getPickupPoint() + "\n" +
                            "Drop: " + booking.getDropPoint() + "\n\n" +

                            "If you have already made a payment, a full refund will be processed within 7 working days.\n\n"
                            +

                            "We apologize for the inconvenience caused.\n\n" +

                            "Thank you for using Smart Ride Sharing!\n\n" +

                            "Best Regards,\n" +
                            "Smart Ride Sharing Team");

            mailSender.send(message);

            System.out.println("Booking cancellation email sent to " + email);

        } catch (Exception e) {
            System.out.println("Failed to send booking cancellation email.");
        }
    }

    // ===============================
    // NEW METHOD 3 : PASSENGER CANCELLED BOOKING
    // ===============================
    public void sendPassengerCancelledEmail(String email, Booking booking) {

        try {
            SimpleMailMessage message = new SimpleMailMessage();

            message.setFrom("your_email@gmail.com");
            message.setTo(email);
            message.setSubject("Passenger Cancelled Ride Booking");

            message.setText(
                    "Hello Driver,\n\n" +

                            "The passenger has cancelled the ride booking.\n\n" +

                            "Booking Details:\n" +
                            "Passenger: " + booking.getPassenger() + "\n" +
                            "From: " + booking.getFromCity() + "\n" +
                            "To: " + booking.getToCity() + "\n" +
                            "Date: " + booking.getRideDate() + "\n" +
                            "Seats: " + booking.getSeats() + "\n\n" +

                            "Please check your dashboard for updates.\n\n" +

                            "RideShare Team");

            mailSender.send(message);

            System.out.println("Passenger cancellation email sent to driver.");

        } catch (Exception e) {
            System.out.println("Driver email failed.");
        }
    }
}
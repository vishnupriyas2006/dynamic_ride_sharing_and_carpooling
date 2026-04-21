package com.example.demo;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String role;

    private String firstName;
    private String lastName;
    private String dob;
    private String gender;
    private String contactNumber;

    private String doorNo;
    private String street;
    private String area;
    private String city;
    private String state;
    private String pincode;
    private String country;

    private String school10th;
    private String year10th;
    private String percent10th;

    private String school12th;
    private String year12th;
    private String percent12th;

    private String collegeGrad;
    private String yearGrad;
    private String percentGrad;

    private String docType;
    private String docPath;

    // ====== GETTERS & SETTERS ======

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getDob() {
        return dob;
    }

    public void setDob(String dob) {
        this.dob = dob;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getContactNumber() {
        return contactNumber;
    }

    public void setContactNumber(String contactNumber) {
        this.contactNumber = contactNumber;
    }

    public String getDoorNo() {
        return doorNo;
    }

    public void setDoorNo(String doorNo) {
        this.doorNo = doorNo;
    }

    public String getStreet() {
        return street;
    }

    public void setStreet(String street) {
        this.street = street;
    }

    public String getArea() {
        return area;
    }

    public void setArea(String area) {
        this.area = area;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public String getPincode() {
        return pincode;
    }

    public void setPincode(String pincode) {
        this.pincode = pincode;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public String getSchool10th() {
        return school10th;
    }

    public void setSchool10th(String school10th) {
        this.school10th = school10th;
    }

    public String getYear10th() {
        return year10th;
    }

    public void setYear10th(String year10th) {
        this.year10th = year10th;
    }

    public String getPercent10th() {
        return percent10th;
    }

    public void setPercent10th(String percent10th) {
        this.percent10th = percent10th;
    }

    public String getSchool12th() {
        return school12th;
    }

    public void setSchool12th(String school12th) {
        this.school12th = school12th;
    }

    public String getYear12th() {
        return year12th;
    }

    public void setYear12th(String year12th) {
        this.year12th = year12th;
    }

    public String getPercent12th() {
        return percent12th;
    }

    public void setPercent12th(String percent12th) {
        this.percent12th = percent12th;
    }

    public String getCollegeGrad() {
        return collegeGrad;
    }

    public void setCollegeGrad(String collegeGrad) {
        this.collegeGrad = collegeGrad;
    }

    public String getYearGrad() {
        return yearGrad;
    }

    public void setYearGrad(String yearGrad) {
        this.yearGrad = yearGrad;
    }

    public String getPercentGrad() {
        return percentGrad;
    }

    public void setPercentGrad(String percentGrad) {
        this.percentGrad = percentGrad;
    }

    public String getDocType() {
        return docType;
    }

    public void setDocType(String docType) {
        this.docType = docType;
    }

    public String getDocPath() {
        return docPath;
    }

    public void setDocPath(String docPath) {
        this.docPath = docPath;
    }
}

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50),
    
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    dob VARCHAR(20),
    gender VARCHAR(20),
    contact_number VARCHAR(20),
    
    door_no VARCHAR(50),
    street VARCHAR(100),
    area VARCHAR(100),
    city VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(20),
    country VARCHAR(100),
    
    school_10th VARCHAR(200),
    year_10th VARCHAR(10),
    percent_10th VARCHAR(10),
    
    school_12th VARCHAR(200),
    year_12th VARCHAR(10),
    percent_12th VARCHAR(10),
    
    college_grad VARCHAR(200),
    year_grad VARCHAR(10),
    percent_grad VARCHAR(10),
    
    doc_type VARCHAR(50),
    doc_path TEXT
);

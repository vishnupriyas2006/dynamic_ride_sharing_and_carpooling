import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Upload, ArrowRight, ArrowLeft } from 'lucide-react';
import Navbar from './Navbar';

const steps = [
    { id: 1, name: 'Personal Details' },
    { id: 2, name: 'Address Details' },
    { id: 3, name: 'Education' },
    { id: 4, name: 'Documents' },
];

const RegistrationForm = () => {
    const [currentStep, setCurrentStep] = useState(0);
    const [role, setRole] = useState('PASSENGER');
    const navigate = useNavigate();
    const { register, handleSubmit, trigger, formState: { errors } } = useForm();

    // File state handling separately as react-hook-form file handling can be tricky with controlled components
    const [selectedFile, setSelectedFile] = useState(null);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0]);
        }
    };

    const nextStep = async () => {
        const fieldsToValidate = getFieldsForStep(currentStep);
        const isValid = await trigger(fieldsToValidate);
        if (isValid) {
            setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
        }
    };

    const prevStep = () => {
        setCurrentStep((prev) => Math.max(prev - 1, 0));
    };

    const getFieldsForStep = (step) => {
        switch (step) {
            case 0: return ['firstName', 'lastName', 'email', 'dob', 'gender', 'contactNumber'];
            case 1: return ['doorNo', 'street', 'area', 'city', 'state', 'pincode', 'country'];
            case 2: return ['school10th', 'year10th', 'percent10th', 'school12th', 'year12th', 'percent12th', 'collegeGrad', 'yearGrad', 'percentGrad'];
            case 3: return ['docType']; // docPath is file, handled manually
            default: return [];
        }
    };

    const onSubmit = async (data) => {
        if (!selectedFile) {
            Swal.fire('Error', 'Please upload a document', 'error');
            return;
        }

        const formData = new FormData();
        // Wrap text data in 'user' JSON string
        const userJson = JSON.stringify({ ...data, role });
        formData.append('user', userJson);
        formData.append('file', selectedFile);

        try {
            const response = await fetch('http://localhost:8080/api/auth/register', {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            if (result.status === 'success') {
                Swal.fire({
                    title: 'Registration Successful!',
                    text: 'Credentials have been sent to your email.',
                    icon: 'success',
                    timer: 3000,
                    showConfirmButton: false
                }).then(() => {
                    navigate('/login');
                });
            } else {
                Swal.fire('Error', result.message || 'Registration failed', 'error');
            }
        } catch (error) {
            console.error('Registration Error', error);
            Swal.fire('Error', 'Something went wrong. Please try again.', 'error');
        }
    };

    // Helper for input fields
    const InputField = ({ name, label, type = "text", placeholder, required = true }) => (
        <div className="col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            <input
                type={type}
                {...register(name, { required: required ? `${label} is required` : false })}
                placeholder={placeholder}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors ${errors[name] ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors[name] && <span className="text-xs text-red-500 mt-1">{errors[name].message}</span>}
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <Navbar />

            <div className="flex-grow flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl w-full bg-white rounded-2xl shadow-xl overflow-hidden">

                    {/* Header & Role Selection */}
                    <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-8 text-center text-white">
                        <h2 className="text-3xl font-bold mb-4">Join Rideshare</h2>
                        <p className="mb-6 opacity-90">Register as a Driver or Passenger to get started</p>

                        <div className="inline-flex bg-blue-900/50 p-1 rounded-lg">
                            <button
                                onClick={() => setRole('PASSENGER')}
                                className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${role === 'PASSENGER' ? 'bg-white text-blue-900 shadow-md' : 'text-blue-100 hover:text-white'}`}
                            >
                                Passenger
                            </button>
                            <button
                                onClick={() => setRole('DRIVER')}
                                className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${role === 'DRIVER' ? 'bg-white text-blue-900 shadow-md' : 'text-blue-100 hover:text-white'}`}
                            >
                                Driver
                            </button>
                        </div>
                    </div>

                    <div className="p-8">
                        {/* Stepper Header */}
                        <div className="mb-8">
                            <div className="flex items-center justify-between relative">
                                <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1 bg-gray-200 -z-10"></div>
                                {steps.map((step, index) => (
                                    <div key={step.id} className="flex flex-col items-center bg-white px-2">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300 ${currentStep >= index ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
                                            {currentStep > index ? <Check size={20} /> : step.id}
                                        </div>
                                        <span className={`text-xs mt-2 font-medium ${currentStep >= index ? 'text-green-600' : 'text-gray-400'}`}>{step.name}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Form Content */}
                        <form onSubmit={handleSubmit(onSubmit)}>
                            <div className="min-h-[300px]">
                                <motion.div
                                    key={currentStep}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    {/* Step 1: Personal Details */}
                                    {currentStep === 0 && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <InputField name="firstName" label="First Name" placeholder="John" />
                                            <InputField name="lastName" label="Last Name" placeholder="Doe" />
                                            <InputField name="email" label="Email Address" type="email" placeholder="john@example.com" />
                                            <InputField name="contactNumber" label="Phone Number" placeholder="+1234567890" />
                                            <div className="col-span-1">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                                                <input type="date" {...register("dob", { required: "Date of Birth is required" })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                                                {errors.dob && <span className="text-xs text-red-500">{errors.dob.message}</span>}
                                            </div>
                                            <div className="col-span-1">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                                                <select {...register("gender", { required: "Gender is required" })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none">
                                                    <option value="">Select Gender</option>
                                                    <option value="Male">Male</option>
                                                    <option value="Female">Female</option>
                                                    <option value="Other">Other</option>
                                                </select>
                                                {errors.gender && <span className="text-xs text-red-500">{errors.gender.message}</span>}
                                            </div>
                                        </div>
                                    )}

                                    {/* Step 2: Address Details */}
                                    {currentStep === 1 && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <InputField name="doorNo" label="Door / Flat No" placeholder="101" />
                                            <InputField name="street" label="Street Name" placeholder="Main St" />
                                            <InputField name="area" label="Area" placeholder="Downtown" />
                                            <InputField name="city" label="City" placeholder="New York" />
                                            <InputField name="state" label="State" placeholder="NY" />
                                            <InputField name="pincode" label="Pincode/Zip" placeholder="10001" />
                                            <InputField name="country" label="Country" placeholder="USA" />
                                        </div>
                                    )}

                                    {/* Step 3: Education Details */}
                                    {currentStep === 2 && (
                                        <div className="space-y-6">
                                            <div className="bg-gray-50 p-4 rounded-lg">
                                                <h4 className="font-semibold text-gray-700 mb-2 border-b pb-2">10th Standard</h4>
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                    <InputField name="school10th" label="School Name" placeholder="ABC High School" />
                                                    <InputField name="year10th" label="Passing Year" placeholder="2015" />
                                                    <InputField name="percent10th" label="Percentage" placeholder="85" />
                                                </div>
                                            </div>
                                            <div className="bg-gray-50 p-4 rounded-lg">
                                                <h4 className="font-semibold text-gray-700 mb-2 border-b pb-2">12th Standard</h4>
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                    <InputField name="school12th" label="School/College Name" placeholder="XYZ College" />
                                                    <InputField name="year12th" label="Passing Year" placeholder="2017" />
                                                    <InputField name="percent12th" label="Percentage" placeholder="88" />
                                                </div>
                                            </div>
                                            <div className="bg-gray-50 p-4 rounded-lg">
                                                <h4 className="font-semibold text-gray-700 mb-2 border-b pb-2">Graduation</h4>
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                    <InputField name="collegeGrad" label="College Name" placeholder="University of Tech" />
                                                    <InputField name="yearGrad" label="Passing Year" placeholder="2021" />
                                                    <InputField name="percentGrad" label="Percentage/CGPA" placeholder="9.0" />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Step 4: Document Upload */}
                                    {currentStep === 3 && (
                                        <div className="flex flex-col items-center justify-center space-y-6 py-10">
                                            <div className="w-full max-w-md">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">Document Type</label>
                                                <select {...register("docType", { required: "Document type is required" })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-lg">
                                                    <option value="">Select Document Type</option>
                                                    <option value="Aadhaar">Aadhaar Card</option>
                                                    <option value="PAN">PAN Card</option>
                                                </select>
                                                {errors.docType && <span className="text-xs text-red-500">{errors.docType.message}</span>}
                                            </div>

                                            <div className="w-full max-w-md">
                                                <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                        <Upload className="w-12 h-12 text-gray-400 mb-4" />
                                                        <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                                        <p className="text-xs text-gray-500">PNG, JPG or PDF</p>
                                                        {selectedFile && <p className="mt-2 text-sm font-semibold text-green-600">Selected: {selectedFile.name}</p>}
                                                    </div>
                                                    <input type="file" className="hidden" onChange={handleFileChange} accept=".png,.jpg,.jpeg,.pdf" />
                                                </label>
                                                {!selectedFile && <span className="text-xs text-red-500 mt-1 block text-center">Please upload a document to proceed</span>}
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            </div>

                            {/* Navigation Buttons */}
                            <div className="flex justify-between mt-8 pt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={prevStep}
                                    disabled={currentStep === 0}
                                    className={`flex items-center px-6 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors ${currentStep === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <ArrowLeft size={18} className="mr-2" /> Back
                                </button>

                                {currentStep < steps.length - 1 ? (
                                    <button
                                        type="button"
                                        onClick={nextStep}
                                        className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl"
                                    >
                                        Next <ArrowRight size={18} className="ml-2" />
                                    </button>
                                ) : (
                                    <button
                                        type="submit"
                                        className="flex items-center px-8 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors shadow-lg hover:shadow-xl"
                                    >
                                        Submit Registration <Check size={18} className="ml-2" />
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RegistrationForm;

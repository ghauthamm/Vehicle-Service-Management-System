const mongoose = require('mongoose');
const Service = require('./models/Service');
require('dotenv').config();

// Sample services data
const servicesData = [
    {
        name: 'Basic Car Wash',
        description: 'Complete exterior and interior cleaning including vacuum, wash, and wax.',
        category: 'Detailing',
        price: 500,
        duration: 60,
        isActive: true,
        features: [
            'Exterior wash and wax',
            'Interior vacuum cleaning',
            'Dashboard cleaning',
            'Window cleaning',
            'Tire cleaning'
        ]
    },
    {
        name: 'Oil Change Service',
        description: 'Complete engine oil change with filter replacement using high-quality oil.',
        category: 'Maintenance',
        price: 1500,
        duration: 45,
        isActive: true,
        features: [
            'Engine oil change',
            'Oil filter replacement',
            'Fluid level check',
            'Basic inspection',
            'Disposal of old oil'
        ]
    },
    {
        name: 'Brake Inspection',
        description: 'Comprehensive brake system inspection and maintenance service.',
        category: 'Inspection',
        price: 800,
        duration: 90,
        isActive: true,
        features: [
            'Brake pad inspection',
            'Brake fluid check',
            'Brake disc inspection',
            'Brake performance test',
            'Safety report'
        ]
    },
    {
        name: 'Engine Tune-Up',
        description: 'Complete engine tune-up service to optimize performance and fuel efficiency.',
        category: 'Maintenance',
        price: 3500,
        duration: 180,
        isActive: true,
        features: [
            'Spark plug replacement',
            'Air filter replacement',
            'Fuel system cleaning',
            'Engine diagnostic',
            'Performance optimization'
        ]
    },
    {
        name: 'AC Service',
        description: 'Air conditioning system service including gas refill and filter cleaning.',
        category: 'Maintenance',
        price: 2000,
        duration: 120,
        isActive: true,
        features: [
            'AC gas refill',
            'Filter cleaning/replacement',
            'System diagnostic',
            'Temperature check',
            'Leak detection'
        ]
    },
    {
        name: 'Battery Check',
        description: 'Complete battery health check and replacement service if needed.',
        category: 'Battery Service',
        price: 300,
        duration: 30,
        isActive: true,
        features: [
            'Battery voltage test',
            'Terminal cleaning',
            'Load test',
            'Health report',
            'Installation if replacement needed'
        ]
    },
    {
        name: 'Wheel Alignment',
        description: 'Professional wheel alignment service for better handling and tire life.',
        category: 'Maintenance',
        price: 1200,
        duration: 90,
        isActive: true,
        features: [
            'Computer wheel alignment',
            'Tire pressure check',
            'Steering adjustment',
            'Alignment report',
            'Test drive'
        ]
    },
    {
        name: 'Engine Repair',
        description: 'Comprehensive engine repair service for various engine problems.',
        category: 'Repair',
        price: 8000,
        duration: 480,
        isActive: true,
        features: [
            'Engine diagnostic',
            'Parts replacement',
            'Performance testing',
            'Warranty included',
            'Quality assurance'
        ]
    }
];

async function seedServices() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/vehicle_service_db');
        console.log('Connected to MongoDB');

        // Clear existing services
        await Service.deleteMany({});
        console.log('Cleared existing services');

        // Insert sample services
        const insertedServices = await Service.insertMany(servicesData);
        console.log(`Inserted ${insertedServices.length} services`);

        console.log('Database seeded successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
}

seedServices();
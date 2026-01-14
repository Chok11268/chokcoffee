const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

dotenv.config();

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            dbName: 'chokcoffee'
        });
        console.log('MongoDB Connected');

        const adminEmail = 'admin@chokcoffee.com';
        const adminPassword = 'admin123'; // รหัสผ่านต้อง > 6 ตัวอักษร

        // Check if admin exists
        const userExists = await User.findOne({ email: adminEmail });

        if (userExists) {
            // Update to be admin just in case
            userExists.role = 'admin';
            userExists.username = 'Admin';
            userExists.password = adminPassword; // This will be hashed by pre-save hooks if I save it correctly? 
            // Wait, pre-save hook only runs on save if modified.
            // Let's just remove and recreate to be sure about hashing or handle update carefully.
            // Actually, updating directly might skip pre-save hooks if using updateOne. 
            // Using save() triggers it.
            await userExists.save();
            console.log('Admin user updated.');
        } else {
            const user = await User.create({
                username: 'Admin',
                email: adminEmail,
                password: adminPassword,
                role: 'admin'
            });
            console.log('Admin user created.');
        }

        console.log('-----------------------------------');
        console.log('Admin Credentials:');
        console.log('Email: ' + adminEmail);
        console.log('Password: ' + adminPassword);
        console.log('-----------------------------------');

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

createAdmin();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

const seedUser = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/nutriplanDB');
    console.log('MongoDB connected for seeding...');

    const email = 'priyan@gmail.com';
    const password = 'priyan123';
    const name = 'priyan';

    // Check if user exists
    let user = await User.findOne({ email });
    if (user) {
      console.log('User already exists, updating password...');
    } else {
      user = new User({ name, email });
      console.log('Creating new user...');
    }

    const salt = await bcrypt.genSalt(12);
    user.password = await bcrypt.hash(password, salt);
    user.name = name; // Ensure name is set correctly

    await user.save();
    console.log(`User ${email} created/updated successfully with password: ${password}`);
    
    mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Error seeding user:', err);
    process.exit(1);
  }
};

seedUser();

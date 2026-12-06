require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const mongoose = require('mongoose');
const User = require('../models/User');

async function resetPasswords() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected!');

    const users = [
      {
        email: 'admin@dilicart.com',
        password: 'NewAdmin@2026'
      },
      {
        email: 'maria@dilicart.com',
        password: 'NewMaria@2026'
      },
      {
        email: 'juan@dilicart.com',
        password: 'NewJuan@2026'
      }
    ];

    for (const item of users) {
      const user = await User.findOne({ email: item.email }).select('+passwordHash');

      if (!user) {
        console.log(`User not found: ${item.email}`);
        continue;
      }

      user.passwordHash = item.password;
      await user.save();

      console.log(`Password updated: ${item.email}`);
    }

  } catch (error) {
    console.error('Reset error:', error.message);
  } finally {
    await mongoose.disconnect();
  }
}

resetPasswords();
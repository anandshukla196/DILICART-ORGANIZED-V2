require('dotenv').config({ path: '../.env' });

const mongoose = require('mongoose');
const User = require('./models/User');

async function checkLogin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log('MongoDB Connected');

    const email = 'admin@dilicart.com';
    const password = 'admin@2212';

    const user = await User.findOne({ email })
      .select('+passwordHash');

    if (!user) {
      console.log('RESULT: USER NOT FOUND');
      return;
    }

    console.log('User Found:', user.email);
    console.log('Role:', user.role);
    console.log('Status:', user.status);

    const match = await user.comparePassword(password);

    console.log(
      'PASSWORD RESULT:',
      match ? 'MATCH' : 'NOT MATCH'
    );

  } catch (error) {
    console.error('ERROR:', error.message);
  } finally {
    await mongoose.disconnect();
  }
}

checkLogin();
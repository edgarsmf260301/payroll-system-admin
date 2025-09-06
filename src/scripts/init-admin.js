const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

const AdminSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
}, {
  timestamps: true,
});

const Admin = mongoose.models.Admin || mongoose.model('Admin', AdminSchema);

async function initAdmin() {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/accounting-system';
    await mongoose.connect(MONGODB_URI);
    
    console.log('Connected to MongoDB');
    
    // Delete existing admin first
    await Admin.deleteMany({ email: 'sistemacontablemf@gmail.com' });
    console.log('Deleted existing admin if any');
    
    // Create admin user with exact credentials
    const admin = new Admin({
      email: 'sistemacontablemf@gmail.com',
      password: 'Mf21012025'
    });
    
    await admin.save();
    console.log('Admin user created successfully');
    console.log('Email:', admin.email);
    console.log('Password:', admin.password);
    
    // Verify the admin was created
    const verifyAdmin = await Admin.findOne({ email: 'sistemacontablemf@gmail.com' });
    if (verifyAdmin) {
      console.log('Verification successful - Admin exists in database');
      console.log('Stored email:', verifyAdmin.email);
      console.log('Stored password:', verifyAdmin.password);
    } else {
      console.log('ERROR: Admin not found after creation');
    }
    
  } catch (error) {
    console.error('Error initializing admin:', error);
  } finally {
    await mongoose.disconnect();
  }
}

initAdmin();

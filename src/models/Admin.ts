import mongoose from 'mongoose';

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
  collection: 'admin' // Force the collection name to be 'admin' instead of 'admins'
});

export default mongoose.models.Admin || mongoose.model('Admin', AdminSchema);

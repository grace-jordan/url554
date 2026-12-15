import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 30 },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 254 },
  firstName: { type: String, required: true, trim: true, maxlength: 60 },
  lastName: { type: String, required: true, trim: true, maxlength: 60 },
  passwordHash: { type: String, required: true, select: false },
}, { timestamps: true });

export default mongoose.model('User', userSchema);
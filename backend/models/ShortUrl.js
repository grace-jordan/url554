import mongoose from 'mongoose';

const shortUrlSchema = new mongoose.Schema({
  shortCode: { type: String, required: true, unique: true, index: true },
  originalUrl: { type: String, required: true, maxlength: 2048 },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  clicks: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('ShortUrl', shortUrlSchema);
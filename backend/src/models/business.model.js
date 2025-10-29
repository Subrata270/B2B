const mongoose = require('mongoose');

const BusinessSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  slug: { type: String, index: true },
  description: String,
  categories: [String],
  services: [String],
  logoUrl: String,
  images: [String],
  contact: {
    email: String,
    phone: String,
    website: String,
  },
  address: {
    country: String,
    city: String,
    street: String,
    postalCode: String,
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: undefined }, // [lng, lat]
    },
  },
  status: { type: String, enum: ['pending', 'active', 'rejected', 'archived'], default: 'pending' },
}, { timestamps: true });

BusinessSchema.index({ name: 'text', description: 'text', services: 'text' });
BusinessSchema.index({ 'address.location': '2dsphere' });

module.exports = mongoose.model('Business', BusinessSchema);

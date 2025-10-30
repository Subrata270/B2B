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

// Ensure invalid/incomplete geo points don't break saves: remove location if coordinates are missing or invalid
BusinessSchema.pre('validate', function (next) {
  try {
    if (!this.address || !this.address.location) return next();
    const loc = this.address.location;
    if (!loc.coordinates) {
      // remove incomplete location
      this.address.location = undefined;
      return next();
    }
    if (Array.isArray(loc.coordinates) && loc.coordinates.length === 2) {
      const [lng, lat] = loc.coordinates;
      if (typeof lng === 'number' && typeof lat === 'number') return next();
      const nlng = parseFloat(lng);
      const nlat = parseFloat(lat);
      if (Number.isFinite(nlng) && Number.isFinite(nlat)) {
        this.address.location.coordinates = [nlng, nlat];
        return next();
      }
    }
    // any other malformed shape -> remove
    this.address.location = undefined;
    return next();
  } catch (err) {
    return next(err);
  }
});

module.exports = mongoose.model('Business', BusinessSchema);

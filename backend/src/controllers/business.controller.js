const Business = require('../models/business.model');

function sanitizeLocation(address) {
  if (!address || !address.location) return;
  const loc = address.location;
  // allow either { coordinates: [lng, lat] } or { coordinates: "lng,lat" }
  if (Array.isArray(loc.coordinates)) {
    const [lng, lat] = loc.coordinates;
    if (typeof lng === 'number' && typeof lat === 'number') return; // ok
    // try to coerce
    const nlng = parseFloat(lng);
    const nlat = parseFloat(lat);
    if (!Number.isFinite(nlng) || !Number.isFinite(nlat)) {
      throw new Error('Invalid location coordinates');
    }
    address.location.coordinates = [nlng, nlat];
    return;
  }

  // coordinates missing or malformed -> remove the location so mongoose doesn't try to index it
  if (!loc.coordinates) {
    delete address.location;
    return;
  }

  // if coordinates is a string like "lng,lat"
  if (typeof loc.coordinates === 'string') {
    const parts = loc.coordinates.split(',').map(p => p.trim());
    if (parts.length !== 2) throw new Error('Invalid location coordinates');
    const nlng = parseFloat(parts[0]);
    const nlat = parseFloat(parts[1]);
    if (!Number.isFinite(nlng) || !Number.isFinite(nlat)) throw new Error('Invalid location coordinates');
    address.location.coordinates = [nlng, nlat];
    return;
  }

  // anything else -> remove to avoid mongo error
  delete address.location;
}

exports.create = async (req, res, next) => {
  try {
    const owner = req.user._id;
    const payload = { ...req.body };
    try {
      if (payload.address) sanitizeLocation(payload.address);
    } catch (err) {
      return res.status(400).json({ message: err.message });
    }
    const business = await Business.create({ ...payload, owner });
    res.status(201).json(business);
  } catch (err) {
    next(err);
  }
};

exports.list = async (req, res, next) => {
  try {
    const { q, category, country, page = 1, limit = 10 } = req.query;
    const filter = { status: 'active' };
    if (category) filter.categories = category;
    if (country) filter['address.country'] = country;
    let query = Business.find(filter);
    if (q) {
      query = Business.find({ $text: { $search: q }, ...filter }, { score: { $meta: 'textScore' } }).sort({ score: { $meta: 'textScore' } });
    } else {
      query = query.sort({ createdAt: -1 });
    }
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const items = await query.skip(skip).limit(parseInt(limit, 10)).exec();
    res.json({ items, page: parseInt(page, 10) });
  } catch (err) {
    next(err);
  }
};

exports.get = async (req, res, next) => {
  try {
    const { id } = req.params;
    const item = await Business.findById(id).populate('owner', 'name email');
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const item = await Business.findById(id);
    if (!item) return res.status(404).json({ message: 'Not found' });
    if (String(item.owner) !== String(req.user._id) && req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    const payload = { ...req.body };
    try {
      if (payload.address) sanitizeLocation(payload.address);
    } catch (err) {
      return res.status(400).json({ message: err.message });
    }
    Object.assign(item, payload);
    await item.save();
    res.json(item);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const item = await Business.findById(id);
    if (!item) return res.status(404).json({ message: 'Not found' });
    if (String(item.owner) !== String(req.user._id) && req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    await item.remove();
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

const Business = require('../models/business.model');

exports.create = async (req, res, next) => {
  try {
    const owner = req.user._id;
    const payload = req.body;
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
    Object.assign(item, req.body);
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

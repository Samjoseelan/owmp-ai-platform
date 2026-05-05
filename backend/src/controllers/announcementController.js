const mongoose = require('mongoose');
const Announcement = require('../models/Announcement');

// @route GET /api/announcements
exports.getAnnouncements = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ success: true, count: 0, data: [], isMock: true });
    }

    const filter = {
      $or: [
        { targetRoles: req.user.role },
        { targetRoles: 'all' },
      ],
    };

    const annts = await Announcement.find(filter)
      .populate('sentBy', 'name email')
      .sort({ pinned: -1, createdAt: -1 })
      .limit(50);

    res.json({ success: true, count: annts.length, data: annts });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Database failure' });
  }
};

// @route POST /api/announcements
exports.createAnnouncement = async (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ success: false, message: 'Title and content are required' });
  }

  try {
    if (mongoose.connection.readyState !== 1) {
      const mockAnn = {
        _id: 'mock_' + Date.now(),
        ...req.body,
        sentBy: { _id: req.user._id, name: req.user.name || 'System Admin' },
        createdAt: new Date(),
        views: 0,
        clicks: 0,
        isMock: true
      };
      return res.status(201).json({ success: true, data: mockAnn, message: 'Simulated Broadcast (DB Offline)' });
    }

    const ann = await Announcement.create({ ...req.body, sentBy: req.user._id });
    await ann.populate('sentBy', 'name email');
    res.status(201).json({ success: true, message: 'Announcement created successfully', data: ann });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Broadcast failed' });
  }
};

const mongoose = require('mongoose');
const Document = require('../models/Document');
const logger = require('../utils/logger');

// @route GET /api/documents
exports.getDocuments = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ success: true, count: 0, total: 0, page: 1, pages: 1, data: [], isMock: true });
    }

    const filter = {};
    if (req.user.role === 'intern') {
      filter.user = req.user._id;
    } else if (req.query.userId) {
      filter.user = req.query.userId;
    }
    if (req.query.category) filter.category = req.query.category;

    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 50);
    const skip  = (page - 1) * limit;

    const [docs, total] = await Promise.all([
      Document.find(filter)
        .select('-fileData')
        .populate('user', 'name email')
        .populate('uploadedBy', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Document.countDocuments(filter),
    ]);

    res.json({ success: true, count: docs.length, total, page, pages: Math.ceil(total / limit), data: docs });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Database failure' });
  }
};

// @route POST /api/documents
exports.uploadDocument = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }

  try {
    if (mongoose.connection.readyState !== 1) {
      const mockDoc = {
        _id: 'mock_' + Date.now(),
        user: req.body.userId || req.user._id,
        name: req.body.name || req.file.originalname,
        category: req.body.category || 'Other',
        size: (req.file.size / 1024 / 1024).toFixed(2) + ' MB',
        createdAt: new Date(),
        status: 'verified',
        isMock: true
      };
      return res.status(201).json({ success: true, data: mockDoc, message: 'Simulated Upload (DB Offline)' });
    }

    const doc = await Document.create({
      user:               req.body.userId || req.user._id,
      name:               req.body.name   || req.file.originalname,
      originalName:       req.file.originalname,
      mimetype:           req.file.mimetype,
      size:               req.file.size,
      fileData:           req.file.buffer,
      contentType:        req.file.mimetype,
      uploadedBy:         req.user._id,
      category:           req.body.category || 'Other',
    });

    await doc.populate('user', 'name email');
    await doc.populate('uploadedBy', 'name');
    
    const resDoc = doc.toObject();
    delete resDoc.fileData;
    res.status(201).json({ success: true, data: resDoc });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Upload failed' });
  }
};

// @route DELETE /api/documents/:id
exports.deleteDocument = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ success: true, message: 'Document deleted from session (Mock)' });
    }

    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });

    await doc.deleteOne();
    res.json({ success: true, message: 'Document deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Deletion failed' });
  }
};
// @route GET /api/documents/:id/download
exports.downloadDocument = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(404).json({ success: false, message: 'Download unavailable (DB Offline)' });
    }

    const doc = await Document.findById(req.params.id);
    if (!doc || !doc.fileData) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    res.set('Content-Type', doc.contentType);
    res.set('Content-Disposition', `attachment; filename="${doc.originalName || doc.name}"`);
    res.send(doc.fileData);
  } catch (err) {
    res.status(500).json({ success: false, message: 'Download failed' });
  }
};

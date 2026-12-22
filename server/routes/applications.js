const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Application = require('../models/Application');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// @route   GET /api/applications
// @desc    Get all applications for logged-in user (with filter/search/sort)
// @access  Private
router.get('/', async (req, res, next) => {
  try {
    const { status, priority, search, sort, page = 1, limit = 10 } = req.query;

    const filter = { user: req.user._id };

    if (status && status !== 'all') filter.status = status;
    if (priority && priority !== 'all') filter.priority = priority;

    if (search) {
      filter.$or = [
        { company: { $regex: search, $options: 'i' } },
        { role: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      company: { company: 1 },
      date: { appliedDate: -1 },
    };
    const sortBy = sortOptions[sort] || sortOptions.newest;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Application.countDocuments(filter);
    const applications = await Application.find(filter)
      .sort(sortBy)
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      count: applications.length,
      total,
      pages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      applications,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/applications/stats
// @desc    Get dashboard statistics
// @access  Private
router.get('/stats', async (req, res, next) => {
  try {
    const userId = req.user._id;

    const statusStats = await Application.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const priorityStats = await Application.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]);

    const totalApplications = await Application.countDocuments({ user: userId });

    // Applications in the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentApplications = await Application.countDocuments({
      user: userId,
      createdAt: { $gte: thirtyDaysAgo },
    });

    // Response rate: (screening + interview + offer) / total
    const responded = statusStats
      .filter((s) => ['screening', 'interview', 'offer'].includes(s._id))
      .reduce((acc, s) => acc + s.count, 0);

    const responseRate =
      totalApplications > 0 ? Math.round((responded / totalApplications) * 100) : 0;

    // Upcoming interviews
    const upcomingInterviews = await Application.find({
      user: userId,
      status: 'interview',
    }).select('company role interviewRounds');

    res.json({
      success: true,
      stats: {
        total: totalApplications,
        recent: recentApplications,
        responseRate,
        byStatus: statusStats.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
        byPriority: priorityStats.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
        upcomingInterviews: upcomingInterviews.length,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/applications/:id
// @desc    Get single application
// @access  Private
router.get('/:id', async (req, res, next) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    res.json({ success: true, application });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/applications
// @desc    Create a new application
// @access  Private
router.post(
  '/',
  [
    body('company').trim().notEmpty().withMessage('Company name is required'),
    body('role').trim().notEmpty().withMessage('Role is required'),
    body('status')
      .optional()
      .isIn(['applied', 'screening', 'interview', 'offer', 'rejected', 'withdrawn'])
      .withMessage('Invalid status'),
    body('priority')
      .optional()
      .isIn(['low', 'medium', 'high'])
      .withMessage('Invalid priority'),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    try {
      const application = await Application.create({
        ...req.body,
        user: req.user._id,
      });

      res.status(201).json({ success: true, application });
    } catch (error) {
      next(error);
    }
  }
);

// @route   PUT /api/applications/:id
// @desc    Update an application
// @access  Private
router.put('/:id', async (req, res, next) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    const updated = await Application.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.json({ success: true, application: updated });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/applications/:id
// @desc    Delete an application
// @access  Private
router.delete('/:id', async (req, res) => {
  // TODO: use next(error) here too once I figure out the error handler flow
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    await application.deleteOne();

    res.json({ success: true, message: 'Application deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/applications/:id/interviews
// @desc    Add an interview round to an application
// @access  Private
router.post('/:id/interviews', async (req, res, next) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    application.interviewRounds.push(req.body);
    await application.save();

    res.status(201).json({ success: true, application });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/applications/:id/interviews/:roundId
// @desc    Update an interview round
// @access  Private
router.put('/:id/interviews/:roundId', async (req, res, next) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    const round = application.interviewRounds.id(req.params.roundId);
    if (!round) {
      return res.status(404).json({ success: false, message: 'Interview round not found' });
    }

    Object.assign(round, req.body);
    await application.save();

    res.json({ success: true, application });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

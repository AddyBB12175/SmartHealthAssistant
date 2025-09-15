const express = require('express');
const Activity = require('../models/Activity');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all activities for a user
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, type, startDate, endDate } = req.query;
    
    const query = { userId: req.userId };
    
    if (type) query.type = type;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const activities = await Activity.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Activity.countDocuments(query);

    res.json({
      activities,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get activities error:', error);
    res.status(500).json({ message: 'Failed to get activities', error: error.message });
  }
});

// Get activity by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const activity = await Activity.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }

    res.json(activity);
  } catch (error) {
    console.error('Get activity error:', error);
    res.status(500).json({ message: 'Failed to get activity', error: error.message });
  }
});

// Create new activity
router.post('/', auth, async (req, res) => {
  try {
    const activityData = {
      ...req.body,
      userId: req.userId
    };

    const activity = new Activity(activityData);
    await activity.save();

    res.status(201).json({
      message: 'Activity created successfully',
      activity
    });
  } catch (error) {
    console.error('Create activity error:', error);
    res.status(500).json({ message: 'Failed to create activity', error: error.message });
  }
});

// Update activity
router.put('/:id', auth, async (req, res) => {
  try {
    const activity = await Activity.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }

    res.json({
      message: 'Activity updated successfully',
      activity
    });
  } catch (error) {
    console.error('Update activity error:', error);
    res.status(500).json({ message: 'Failed to update activity', error: error.message });
  }
});

// Delete activity
router.delete('/:id', auth, async (req, res) => {
  try {
    const activity = await Activity.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }

    res.json({ message: 'Activity deleted successfully' });
  } catch (error) {
    console.error('Delete activity error:', error);
    res.status(500).json({ message: 'Failed to delete activity', error: error.message });
  }
});

// Get daily activity summary
router.get('/summary/daily/:date', auth, async (req, res) => {
  try {
    const date = new Date(req.params.date);
    const summary = await Activity.getDailySummary(req.userId, date);

    res.json({
      date: req.params.date,
      summary
    });
  } catch (error) {
    console.error('Get daily summary error:', error);
    res.status(500).json({ message: 'Failed to get daily summary', error: error.message });
  }
});

// Get weekly activity summary
router.get('/summary/weekly/:startDate', auth, async (req, res) => {
  try {
    const startDate = new Date(req.params.startDate);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);

    const activities = await Activity.find({
      userId: req.userId,
      date: { $gte: startDate, $lte: endDate }
    }).sort({ date: 1 });

    const weeklySummary = {
      startDate,
      endDate,
      totalDuration: activities.reduce((sum, activity) => sum + activity.duration, 0),
      totalCalories: activities.reduce((sum, activity) => sum + (activity.calories || 0), 0),
      totalSteps: activities.reduce((sum, activity) => sum + (activity.steps || 0), 0),
      totalDistance: activities.reduce((sum, activity) => sum + (activity.distance || 0), 0),
      activityCount: activities.length,
      dailyBreakdown: {}
    };

    // Group by day
    activities.forEach(activity => {
      const day = activity.date.toISOString().split('T')[0];
      if (!weeklySummary.dailyBreakdown[day]) {
        weeklySummary.dailyBreakdown[day] = {
          duration: 0,
          calories: 0,
          steps: 0,
          distance: 0,
          activities: []
        };
      }
      
      weeklySummary.dailyBreakdown[day].duration += activity.duration;
      weeklySummary.dailyBreakdown[day].calories += activity.calories || 0;
      weeklySummary.dailyBreakdown[day].steps += activity.steps || 0;
      weeklySummary.dailyBreakdown[day].distance += activity.distance || 0;
      weeklySummary.dailyBreakdown[day].activities.push(activity);
    });

    res.json(weeklySummary);
  } catch (error) {
    console.error('Get weekly summary error:', error);
    res.status(500).json({ message: 'Failed to get weekly summary', error: error.message });
  }
});

// Get activity statistics
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const activities = await Activity.find({
      userId: req.userId,
      date: { $gte: startDate }
    });

    const stats = {
      period: `${days} days`,
      totalActivities: activities.length,
      totalDuration: activities.reduce((sum, activity) => sum + activity.duration, 0),
      totalCalories: activities.reduce((sum, activity) => sum + (activity.calories || 0), 0),
      totalSteps: activities.reduce((sum, activity) => sum + (activity.steps || 0), 0),
      totalDistance: activities.reduce((sum, activity) => sum + (activity.distance || 0), 0),
      averageDuration: 0,
      averageCalories: 0,
      activityTypes: {},
      mostActiveDay: null
    };

    if (activities.length > 0) {
      stats.averageDuration = Math.round(stats.totalDuration / activities.length);
      stats.averageCalories = Math.round(stats.totalCalories / activities.length);

      // Count activity types
      activities.forEach(activity => {
        stats.activityTypes[activity.type] = (stats.activityTypes[activity.type] || 0) + 1;
      });

      // Find most active day
      const dailyTotals = {};
      activities.forEach(activity => {
        const day = activity.date.toISOString().split('T')[0];
        dailyTotals[day] = (dailyTotals[day] || 0) + activity.duration;
      });

      const mostActiveDay = Object.keys(dailyTotals).reduce((a, b) => 
        dailyTotals[a] > dailyTotals[b] ? a : b
      );
      stats.mostActiveDay = mostActiveDay;
    }

    res.json(stats);
  } catch (error) {
    console.error('Get activity stats error:', error);
    res.status(500).json({ message: 'Failed to get activity statistics', error: error.message });
  }
});

module.exports = router;

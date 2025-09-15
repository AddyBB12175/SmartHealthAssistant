const express = require('express');
const { HealthMetric, SleepRecord, HealthGoal } = require('../models/Health');
const auth = require('../middleware/auth');

const router = express.Router();

// Health Metrics Routes
// Get all health metrics
router.get('/metrics', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, type, startDate, endDate } = req.query;
    
    const query = { userId: req.userId };
    
    if (type) query.type = type;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const metrics = await HealthMetric.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await HealthMetric.countDocuments(query);

    res.json({
      metrics,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get health metrics error:', error);
    res.status(500).json({ message: 'Failed to get health metrics', error: error.message });
  }
});

// Create health metric
router.post('/metrics', auth, async (req, res) => {
  try {
    const metricData = {
      ...req.body,
      userId: req.userId
    };

    const metric = new HealthMetric(metricData);
    await metric.save();

    res.status(201).json({
      message: 'Health metric recorded successfully',
      metric
    });
  } catch (error) {
    console.error('Create health metric error:', error);
    res.status(500).json({ message: 'Failed to record health metric', error: error.message });
  }
});

// Update health metric
router.put('/metrics/:id', auth, async (req, res) => {
  try {
    const metric = await HealthMetric.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!metric) {
      return res.status(404).json({ message: 'Health metric not found' });
    }

    res.json({
      message: 'Health metric updated successfully',
      metric
    });
  } catch (error) {
    console.error('Update health metric error:', error);
    res.status(500).json({ message: 'Failed to update health metric', error: error.message });
  }
});

// Delete health metric
router.delete('/metrics/:id', auth, async (req, res) => {
  try {
    const metric = await HealthMetric.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!metric) {
      return res.status(404).json({ message: 'Health metric not found' });
    }

    res.json({ message: 'Health metric deleted successfully' });
  } catch (error) {
    console.error('Delete health metric error:', error);
    res.status(500).json({ message: 'Failed to delete health metric', error: error.message });
  }
});

// Sleep Records Routes
// Get sleep records
router.get('/sleep', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, startDate, endDate } = req.query;
    
    const query = { userId: req.userId };
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const sleepRecords = await SleepRecord.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await SleepRecord.countDocuments(query);

    res.json({
      sleepRecords,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get sleep records error:', error);
    res.status(500).json({ message: 'Failed to get sleep records', error: error.message });
  }
});

// Create sleep record
router.post('/sleep', auth, async (req, res) => {
  try {
    const sleepData = {
      ...req.body,
      userId: req.userId
    };

    const sleepRecord = new SleepRecord(sleepData);
    await sleepRecord.save();

    res.status(201).json({
      message: 'Sleep record created successfully',
      sleepRecord
    });
  } catch (error) {
    console.error('Create sleep record error:', error);
    res.status(500).json({ message: 'Failed to create sleep record', error: error.message });
  }
});

// Update sleep record
router.put('/sleep/:id', auth, async (req, res) => {
  try {
    const sleepRecord = await SleepRecord.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!sleepRecord) {
      return res.status(404).json({ message: 'Sleep record not found' });
    }

    res.json({
      message: 'Sleep record updated successfully',
      sleepRecord
    });
  } catch (error) {
    console.error('Update sleep record error:', error);
    res.status(500).json({ message: 'Failed to update sleep record', error: error.message });
  }
});

// Delete sleep record
router.delete('/sleep/:id', auth, async (req, res) => {
  try {
    const sleepRecord = await SleepRecord.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!sleepRecord) {
      return res.status(404).json({ message: 'Sleep record not found' });
    }

    res.json({ message: 'Sleep record deleted successfully' });
  } catch (error) {
    console.error('Delete sleep record error:', error);
    res.status(500).json({ message: 'Failed to delete sleep record', error: error.message });
  }
});

// Health Goals Routes
// Get health goals
router.get('/goals', auth, async (req, res) => {
  try {
    const { status = 'active' } = req.query;
    
    const query = { userId: req.userId };
    if (status !== 'all') {
      query.status = status;
    }

    const goals = await HealthGoal.find(query)
      .sort({ createdAt: -1 });

    res.json({ goals });
  } catch (error) {
    console.error('Get health goals error:', error);
    res.status(500).json({ message: 'Failed to get health goals', error: error.message });
  }
});

// Create health goal
router.post('/goals', auth, async (req, res) => {
  try {
    const goalData = {
      ...req.body,
      userId: req.userId
    };

    const goal = new HealthGoal(goalData);
    await goal.save();

    res.status(201).json({
      message: 'Health goal created successfully',
      goal
    });
  } catch (error) {
    console.error('Create health goal error:', error);
    res.status(500).json({ message: 'Failed to create health goal', error: error.message });
  }
});

// Update health goal
router.put('/goals/:id', auth, async (req, res) => {
  try {
    const goal = await HealthGoal.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!goal) {
      return res.status(404).json({ message: 'Health goal not found' });
    }

    res.json({
      message: 'Health goal updated successfully',
      goal
    });
  } catch (error) {
    console.error('Update health goal error:', error);
    res.status(500).json({ message: 'Failed to update health goal', error: error.message });
  }
});

// Delete health goal
router.delete('/goals/:id', auth, async (req, res) => {
  try {
    const goal = await HealthGoal.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!goal) {
      return res.status(404).json({ message: 'Health goal not found' });
    }

    res.json({ message: 'Health goal deleted successfully' });
  } catch (error) {
    console.error('Delete health goal error:', error);
    res.status(500).json({ message: 'Failed to delete health goal', error: error.message });
  }
});

// Health Insights and Analytics
router.get('/insights', auth, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const insights = await HealthMetric.getHealthInsights(req.userId, days);

    // Get recent sleep data
    const recentSleep = await SleepRecord.find({
      userId: req.userId,
      date: { $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) }
    }).sort({ date: -1 }).limit(7);

    // Calculate sleep insights
    if (recentSleep.length > 0) {
      const avgSleepTime = recentSleep.reduce((sum, record) => sum + record.totalSleepTime, 0) / recentSleep.length;
      const avgSleepQuality = recentSleep.reduce((sum, record) => sum + record.sleepQuality, 0) / recentSleep.length;

      insights.sleep = {
        averageSleepTime: Math.round(avgSleepTime),
        averageSleepQuality: Math.round(avgSleepQuality * 10) / 10,
        recentRecords: recentSleep.length
      };

      if (avgSleepTime < 420) { // Less than 7 hours
        insights.recommendations.push('Consider getting more sleep - aim for 7-9 hours per night');
      }
    }

    // Get active goals
    const activeGoals = await HealthGoal.find({
      userId: req.userId,
      status: 'active'
    });

    insights.activeGoals = activeGoals.length;
    insights.goals = activeGoals.map(goal => ({
      id: goal._id,
      title: goal.title,
      progress: goal.progress,
      targetDate: goal.targetDate
    }));

    res.json(insights);
  } catch (error) {
    console.error('Get health insights error:', error);
    res.status(500).json({ message: 'Failed to get health insights', error: error.message });
  }
});

// Get health dashboard data
router.get('/dashboard', auth, async (req, res) => {
  try {
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Get recent metrics
    const recentMetrics = await HealthMetric.find({
      userId: req.userId,
      date: { $gte: weekAgo }
    }).sort({ date: -1 }).limit(10);

    // Get recent sleep
    const recentSleep = await SleepRecord.find({
      userId: req.userId,
      date: { $gte: weekAgo }
    }).sort({ date: -1 }).limit(7);

    // Get active goals
    const activeGoals = await HealthGoal.find({
      userId: req.userId,
      status: 'active'
    }).sort({ targetDate: 1 }).limit(5);

    const dashboard = {
      recentMetrics: recentMetrics.map(metric => ({
        id: metric._id,
        type: metric.type,
        value: metric.value,
        date: metric.date,
        notes: metric.notes
      })),
      recentSleep: recentSleep.map(record => ({
        id: record._id,
        date: record.date,
        totalSleepTime: record.totalSleepTime,
        sleepQuality: record.sleepQuality,
        sleepEfficiency: record.sleepEfficiency
      })),
      activeGoals: activeGoals.map(goal => ({
        id: goal._id,
        title: goal.title,
        type: goal.type,
        progress: goal.progress,
        targetValue: goal.targetValue,
        currentValue: goal.currentValue,
        targetDate: goal.targetDate
      })),
      summary: {
        totalMetrics: recentMetrics.length,
        totalSleepRecords: recentSleep.length,
        activeGoalsCount: activeGoals.length
      }
    };

    res.json(dashboard);
  } catch (error) {
    console.error('Get health dashboard error:', error);
    res.status(500).json({ message: 'Failed to get health dashboard', error: error.message });
  }
});

module.exports = router;

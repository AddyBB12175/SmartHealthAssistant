const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get user statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const user = req.user;
    
    // Calculate user statistics
    const stats = {
      profile: {
        bmi: user.calculateBMI(),
        bmr: user.calculateBMR(),
        age: user.profile?.age,
        height: user.profile?.height,
        weight: user.profile?.weight,
        activityLevel: user.profile?.activityLevel,
        goals: user.profile?.goals
      },
      account: {
        memberSince: user.createdAt,
        lastLogin: user.lastLogin,
        preferences: user.preferences
      }
    };

    res.json(stats);
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ message: 'Failed to get user statistics', error: error.message });
  }
});

// Update user preferences
router.put('/preferences', auth, async (req, res) => {
  try {
    const { preferences } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.userId,
      { preferences: { ...req.user.preferences, ...preferences } },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      message: 'Preferences updated successfully',
      preferences: user.preferences
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ message: 'Failed to update preferences', error: error.message });
  }
});

// Export user data
router.get('/export', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    
    // In a real application, you would gather all user data from different collections
    const exportData = {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profile: user.profile,
        preferences: user.preferences,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      },
      exportDate: new Date().toISOString(),
      note: 'This is a basic export. In a full implementation, this would include all health data, activities, meals, etc.'
    };

    res.json(exportData);
  } catch (error) {
    console.error('Export user data error:', error);
    res.status(500).json({ message: 'Failed to export user data', error: error.message });
  }
});

module.exports = router;

const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  type: {
    type: String,
    required: true,
    enum: ['walking', 'running', 'cycling', 'swimming', 'gym', 'yoga', 'dance', 'sports', 'other']
  },
  duration: {
    type: Number, // in minutes
    required: true,
    min: [1, 'Duration must be at least 1 minute']
  },
  intensity: {
    type: String,
    enum: ['low', 'moderate', 'high'],
    default: 'moderate'
  },
  calories: {
    type: Number,
    min: [0, 'Calories cannot be negative']
  },
  distance: {
    type: Number, // in km
    min: [0, 'Distance cannot be negative']
  },
  steps: {
    type: Number,
    min: [0, 'Steps cannot be negative']
  },
  heartRate: {
    average: { type: Number, min: [40, 'Heart rate too low'], max: [220, 'Heart rate too high'] },
    max: { type: Number, min: [40, 'Heart rate too low'], max: [220, 'Heart rate too high'] },
    min: { type: Number, min: [40, 'Heart rate too low'], max: [220, 'Heart rate too high'] }
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot be more than 500 characters']
  },
  location: {
    name: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  weather: {
    temperature: Number,
    condition: String,
    humidity: Number
  }
}, {
  timestamps: true
});

// Index for efficient queries
activitySchema.index({ userId: 1, date: -1 });
activitySchema.index({ userId: 1, type: 1, date: -1 });

// Virtual for formatted duration
activitySchema.virtual('formattedDuration').get(function() {
  const hours = Math.floor(this.duration / 60);
  const minutes = this.duration % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
});

// Static method to get daily summary
activitySchema.statics.getDailySummary = async function(userId, date) {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const activities = await this.find({
    userId,
    date: { $gte: startOfDay, $lte: endOfDay }
  });

  const summary = {
    totalDuration: activities.reduce((sum, activity) => sum + activity.duration, 0),
    totalCalories: activities.reduce((sum, activity) => sum + (activity.calories || 0), 0),
    totalSteps: activities.reduce((sum, activity) => sum + (activity.steps || 0), 0),
    totalDistance: activities.reduce((sum, activity) => sum + (activity.distance || 0), 0),
    activityCount: activities.length,
    activities: activities
  };

  return summary;
};

module.exports = mongoose.model('Activity', activitySchema);


const mongoose = require('mongoose');

const healthMetricSchema = new mongoose.Schema({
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
    enum: ['weight', 'blood-pressure', 'heart-rate', 'sleep', 'mood', 'energy', 'stress', 'hydration', 'custom']
  },
  value: {
    numeric: Number,
    text: String,
    unit: String
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot be more than 500 characters']
  },
  tags: [String],
  source: {
    type: String,
    enum: ['manual', 'device', 'app', 'imported'],
    default: 'manual'
  }
}, {
  timestamps: true
});

const sleepRecordSchema = new mongoose.Schema({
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
  bedtime: {
    type: Date,
    required: true
  },
  wakeTime: {
    type: Date,
    required: true
  },
  totalSleepTime: {
    type: Number, // in minutes
    required: true
  },
  sleepStages: {
    deep: { type: Number, default: 0 }, // in minutes
    light: { type: Number, default: 0 }, // in minutes
    rem: { type: Number, default: 0 }, // in minutes
    awake: { type: Number, default: 0 } // in minutes
  },
  sleepQuality: {
    type: Number,
    min: 1,
    max: 10,
    default: 5
  },
  sleepEfficiency: {
    type: Number,
    min: 0,
    max: 100,
    default: 85
  },
  interruptions: {
    count: { type: Number, default: 0 },
    totalDuration: { type: Number, default: 0 } // in minutes
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot be more than 500 characters']
  },
  factors: {
    caffeine: { type: Boolean, default: false },
    alcohol: { type: Boolean, default: false },
    exercise: { type: Boolean, default: false },
    stress: { type: Boolean, default: false },
    medication: { type: Boolean, default: false }
  }
}, {
  timestamps: true
});

const healthGoalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  type: {
    type: String,
    required: true,
    enum: ['weight', 'fitness', 'nutrition', 'sleep', 'mental-health', 'custom']
  },
  targetValue: {
    type: Number,
    required: true
  },
  currentValue: {
    type: Number,
    default: 0
  },
  unit: {
    type: String,
    required: true
  },
  targetDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'paused', 'cancelled'],
    default: 'active'
  },
  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  milestones: [{
    title: String,
    targetValue: Number,
    achieved: { type: Boolean, default: false },
    achievedDate: Date
  }],
  reminders: {
    enabled: { type: Boolean, default: true },
    frequency: { type: String, enum: ['daily', 'weekly', 'monthly'], default: 'daily' },
    time: String // HH:MM format
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
healthMetricSchema.index({ userId: 1, date: -1, type: 1 });
sleepRecordSchema.index({ userId: 1, date: -1 });
healthGoalSchema.index({ userId: 1, status: 1, targetDate: 1 });

// Virtual for formatted sleep time
sleepRecordSchema.virtual('formattedSleepTime').get(function() {
  const hours = Math.floor(this.totalSleepTime / 60);
  const minutes = this.totalSleepTime % 60;
  return `${hours}h ${minutes}m`;
});

// Static method to get health insights
healthMetricSchema.statics.getHealthInsights = async function(userId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const metrics = await this.find({
    userId,
    date: { $gte: startDate }
  }).sort({ date: -1 });

  const insights = {
    trends: {},
    averages: {},
    recommendations: []
  };

  // Group metrics by type
  const metricsByType = {};
  metrics.forEach(metric => {
    if (!metricsByType[metric.type]) {
      metricsByType[metric.type] = [];
    }
    metricsByType[metric.type].push(metric);
  });

  // Calculate trends and averages
  Object.keys(metricsByType).forEach(type => {
    const typeMetrics = metricsByType[type];
    if (typeMetrics.length > 1) {
      const values = typeMetrics.map(m => m.value.numeric).filter(v => v !== undefined);
      if (values.length > 0) {
        insights.averages[type] = values.reduce((a, b) => a + b, 0) / values.length;
        
        // Calculate trend
        const firstHalf = values.slice(0, Math.floor(values.length / 2));
        const secondHalf = values.slice(Math.floor(values.length / 2));
        
        const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
        const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
        
        insights.trends[type] = secondAvg > firstAvg ? 'increasing' : 
                               secondAvg < firstAvg ? 'decreasing' : 'stable';
      }
    }
  });

  // Generate recommendations based on trends
  if (insights.trends.weight === 'increasing' && insights.averages.weight) {
    insights.recommendations.push('Consider increasing physical activity or adjusting your diet');
  }
  
  if (insights.trends['heart-rate'] === 'increasing') {
    insights.recommendations.push('Monitor your heart rate and consider stress management techniques');
  }

  return insights;
};

module.exports = {
  HealthMetric: mongoose.model('HealthMetric', healthMetricSchema),
  SleepRecord: mongoose.model('SleepRecord', sleepRecordSchema),
  HealthGoal: mongoose.model('HealthGoal', healthGoalSchema)
};

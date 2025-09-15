const express = require('express');
const { MealEntry, FoodItem } = require('../models/Diet');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all meal entries for a user
router.get('/meals', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, mealType, startDate, endDate } = req.query;
    
    const query = { userId: req.userId };
    
    if (mealType) query.mealType = mealType;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const meals = await MealEntry.find(query)
      .populate('foodItems.foodItem')
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await MealEntry.countDocuments(query);

    res.json({
      meals,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get meals error:', error);
    res.status(500).json({ message: 'Failed to get meals', error: error.message });
  }
});

// Get meal entry by ID
router.get('/meals/:id', auth, async (req, res) => {
  try {
    const meal = await MealEntry.findOne({
      _id: req.params.id,
      userId: req.userId
    }).populate('foodItems.foodItem');

    if (!meal) {
      return res.status(404).json({ message: 'Meal not found' });
    }

    res.json(meal);
  } catch (error) {
    console.error('Get meal error:', error);
    res.status(500).json({ message: 'Failed to get meal', error: error.message });
  }
});

// Create new meal entry
router.post('/meals', auth, async (req, res) => {
  try {
    const mealData = {
      ...req.body,
      userId: req.userId
    };

    const meal = new MealEntry(mealData);
    await meal.save();

    res.status(201).json({
      message: 'Meal entry created successfully',
      meal
    });
  } catch (error) {
    console.error('Create meal error:', error);
    res.status(500).json({ message: 'Failed to create meal entry', error: error.message });
  }
});

// Update meal entry
router.put('/meals/:id', auth, async (req, res) => {
  try {
    const meal = await MealEntry.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!meal) {
      return res.status(404).json({ message: 'Meal not found' });
    }

    res.json({
      message: 'Meal entry updated successfully',
      meal
    });
  } catch (error) {
    console.error('Update meal error:', error);
    res.status(500).json({ message: 'Failed to update meal entry', error: error.message });
  }
});

// Delete meal entry
router.delete('/meals/:id', auth, async (req, res) => {
  try {
    const meal = await MealEntry.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!meal) {
      return res.status(404).json({ message: 'Meal not found' });
    }

    res.json({ message: 'Meal entry deleted successfully' });
  } catch (error) {
    console.error('Delete meal error:', error);
    res.status(500).json({ message: 'Failed to delete meal entry', error: error.message });
  }
});

// Get daily nutrition summary
router.get('/nutrition/daily/:date', auth, async (req, res) => {
  try {
    const date = new Date(req.params.date);
    const summary = await MealEntry.getDailyNutrition(req.userId, date);

    res.json({
      date: req.params.date,
      summary
    });
  } catch (error) {
    console.error('Get daily nutrition error:', error);
    res.status(500).json({ message: 'Failed to get daily nutrition', error: error.message });
  }
});

// Get weekly nutrition summary
router.get('/nutrition/weekly/:startDate', auth, async (req, res) => {
  try {
    const startDate = new Date(req.params.startDate);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);

    const meals = await MealEntry.find({
      userId: req.userId,
      date: { $gte: startDate, $lte: endDate }
    }).sort({ date: 1 });

    const weeklySummary = {
      startDate,
      endDate,
      totalCalories: 0,
      totalProtein: 0,
      totalCarbs: 0,
      totalFat: 0,
      totalFiber: 0,
      totalSugar: 0,
      totalSodium: 0,
      dailyBreakdown: {}
    };

    // Group by day
    meals.forEach(meal => {
      const day = meal.date.toISOString().split('T')[0];
      if (!weeklySummary.dailyBreakdown[day]) {
        weeklySummary.dailyBreakdown[day] = {
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0,
          fiber: 0,
          sugar: 0,
          sodium: 0,
          meals: []
        };
      }
      
      weeklySummary.dailyBreakdown[day].calories += meal.totalNutrition.calories;
      weeklySummary.dailyBreakdown[day].protein += meal.totalNutrition.protein;
      weeklySummary.dailyBreakdown[day].carbs += meal.totalNutrition.carbs;
      weeklySummary.dailyBreakdown[day].fat += meal.totalNutrition.fat;
      weeklySummary.dailyBreakdown[day].fiber += meal.totalNutrition.fiber;
      weeklySummary.dailyBreakdown[day].sugar += meal.totalNutrition.sugar;
      weeklySummary.dailyBreakdown[day].sodium += meal.totalNutrition.sodium;
      weeklySummary.dailyBreakdown[day].meals.push(meal);

      // Add to totals
      weeklySummary.totalCalories += meal.totalNutrition.calories;
      weeklySummary.totalProtein += meal.totalNutrition.protein;
      weeklySummary.totalCarbs += meal.totalNutrition.carbs;
      weeklySummary.totalFat += meal.totalNutrition.fat;
      weeklySummary.totalFiber += meal.totalNutrition.fiber;
      weeklySummary.totalSugar += meal.totalNutrition.sugar;
      weeklySummary.totalSodium += meal.totalNutrition.sodium;
    });

    res.json(weeklySummary);
  } catch (error) {
    console.error('Get weekly nutrition error:', error);
    res.status(500).json({ message: 'Failed to get weekly nutrition', error: error.message });
  }
});

// Get food items
router.get('/foods', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    
    const query = {};
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const foods = await FoodItem.find(query)
      .sort({ name: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await FoodItem.countDocuments(query);

    res.json({
      foods,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get foods error:', error);
    res.status(500).json({ message: 'Failed to get food items', error: error.message });
  }
});

// Create new food item
router.post('/foods', auth, async (req, res) => {
  try {
    const food = new FoodItem(req.body);
    await food.save();

    res.status(201).json({
      message: 'Food item created successfully',
      food
    });
  } catch (error) {
    console.error('Create food error:', error);
    res.status(500).json({ message: 'Failed to create food item', error: error.message });
  }
});

// Get nutrition recommendations
router.get('/recommendations', auth, async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const meals = await MealEntry.find({
      userId: req.userId,
      date: { $gte: startDate }
    });

    // Calculate average daily nutrition
    const totalDays = Math.max(1, Math.ceil((new Date() - startDate) / (1000 * 60 * 60 * 24)));
    const avgDaily = {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sugar: 0,
      sodium: 0
    };

    meals.forEach(meal => {
      avgDaily.calories += meal.totalNutrition.calories;
      avgDaily.protein += meal.totalNutrition.protein;
      avgDaily.carbs += meal.totalNutrition.carbs;
      avgDaily.fat += meal.totalNutrition.fat;
      avgDaily.fiber += meal.totalNutrition.fiber;
      avgDaily.sugar += meal.totalNutrition.sugar;
      avgDaily.sodium += meal.totalNutrition.sodium;
    });

    Object.keys(avgDaily).forEach(key => {
      avgDaily[key] = Math.round(avgDaily[key] / totalDays);
    });

    // Generate recommendations based on user profile
    const user = req.user;
    const recommendations = [];

    // Calculate recommended calories based on user profile
    let recommendedCalories = 2000; // Default
    if (user.profile && user.profile.age && user.profile.height && user.profile.weight && user.profile.gender) {
      const bmr = user.calculateBMR();
      const activityMultipliers = {
        'sedentary': 1.2,
        'lightly-active': 1.375,
        'moderately-active': 1.55,
        'very-active': 1.725,
        'extremely-active': 1.9
      };
      const activityLevel = user.profile.activityLevel || 'moderately-active';
      recommendedCalories = Math.round(bmr * activityMultipliers[activityLevel]);
    }

    // Calorie recommendations
    if (avgDaily.calories < recommendedCalories * 0.8) {
      recommendations.push({
        type: 'calories',
        message: `You're consuming ${recommendedCalories - avgDaily.calories} fewer calories than recommended. Consider adding healthy snacks.`,
        priority: 'medium'
      });
    } else if (avgDaily.calories > recommendedCalories * 1.2) {
      recommendations.push({
        type: 'calories',
        message: `You're consuming ${avgDaily.calories - recommendedCalories} more calories than recommended. Consider reducing portion sizes.`,
        priority: 'high'
      });
    }

    // Protein recommendations
    const recommendedProtein = user.profile?.weight ? Math.round(user.profile.weight * 0.8) : 50;
    if (avgDaily.protein < recommendedProtein * 0.8) {
      recommendations.push({
        type: 'protein',
        message: `Consider adding more protein-rich foods like lean meats, fish, beans, or nuts.`,
        priority: 'medium'
      });
    }

    // Fiber recommendations
    if (avgDaily.fiber < 25) {
      recommendations.push({
        type: 'fiber',
        message: `Increase fiber intake by adding more fruits, vegetables, and whole grains.`,
        priority: 'low'
      });
    }

    // Sodium recommendations
    if (avgDaily.sodium > 2300) {
      recommendations.push({
        type: 'sodium',
        message: `Your sodium intake is high. Consider reducing processed foods and adding more fresh ingredients.`,
        priority: 'high'
      });
    }

    res.json({
      period: `${days} days`,
      averageDaily: avgDaily,
      recommendedCalories,
      recommendations
    });
  } catch (error) {
    console.error('Get nutrition recommendations error:', error);
    res.status(500).json({ message: 'Failed to get nutrition recommendations', error: error.message });
  }
});

module.exports = router;

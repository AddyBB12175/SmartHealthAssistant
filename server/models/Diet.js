const mongoose = require('mongoose');

const foodItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  brand: String,
  barcode: String,
  servingSize: {
    amount: { type: Number, required: true },
    unit: { type: String, required: true, enum: ['g', 'ml', 'cup', 'tbsp', 'tsp', 'piece', 'slice'] }
  },
  nutrition: {
    calories: { type: Number, required: true, min: 0 },
    protein: { type: Number, min: 0 }, // in grams
    carbs: { type: Number, min: 0 }, // in grams
    fat: { type: Number, min: 0 }, // in grams
    fiber: { type: Number, min: 0 }, // in grams
    sugar: { type: Number, min: 0 }, // in grams
    sodium: { type: Number, min: 0 }, // in mg
    cholesterol: { type: Number, min: 0 }, // in mg
    vitamins: {
      vitaminA: Number, // in IU
      vitaminC: Number, // in mg
      vitaminD: Number, // in IU
      vitaminE: Number, // in mg
      vitaminK: Number, // in mcg
      thiamine: Number, // in mg
      riboflavin: Number, // in mg
      niacin: Number, // in mg
      vitaminB6: Number, // in mg
      folate: Number, // in mcg
      vitaminB12: Number, // in mcg
      biotin: Number, // in mcg
      pantothenicAcid: Number // in mg
    },
    minerals: {
      calcium: Number, // in mg
      iron: Number, // in mg
      magnesium: Number, // in mg
      phosphorus: Number, // in mg
      potassium: Number, // in mg
      zinc: Number, // in mg
      copper: Number, // in mg
      manganese: Number, // in mg
      selenium: Number // in mcg
    }
  }
});

const mealEntrySchema = new mongoose.Schema({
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
  mealType: {
    type: String,
    required: true,
    enum: ['breakfast', 'lunch', 'dinner', 'snack']
  },
  foodItems: [{
    foodItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoodItem'
    },
    customFood: foodItemSchema,
    quantity: {
      type: Number,
      required: true,
      min: 0.1
    },
    unit: {
      type: String,
      required: true,
      enum: ['g', 'ml', 'cup', 'tbsp', 'tsp', 'piece', 'slice']
    }
  }],
  totalNutrition: {
    calories: { type: Number, default: 0 },
    protein: { type: Number, default: 0 },
    carbs: { type: Number, default: 0 },
    fat: { type: Number, default: 0 },
    fiber: { type: Number, default: 0 },
    sugar: { type: Number, default: 0 },
    sodium: { type: Number, default: 0 }
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot be more than 500 characters']
  },
  image: String, // URL to food image
  location: {
    name: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  }
}, {
  timestamps: true
});

// Index for efficient queries
mealEntrySchema.index({ userId: 1, date: -1 });
mealEntrySchema.index({ userId: 1, mealType: 1, date: -1 });

// Pre-save middleware to calculate total nutrition
mealEntrySchema.pre('save', async function(next) {
  if (this.foodItems && this.foodItems.length > 0) {
    this.totalNutrition = {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sugar: 0,
      sodium: 0
    };

    for (const item of this.foodItems) {
      let nutrition;
      
      if (item.foodItem) {
        // Reference to existing food item
        const FoodItem = mongoose.model('FoodItem');
        const foodItem = await FoodItem.findById(item.foodItem);
        if (foodItem) {
          nutrition = foodItem.nutrition;
        }
      } else if (item.customFood) {
        // Custom food item
        nutrition = item.customFood.nutrition;
      }

      if (nutrition) {
        // Calculate nutrition based on quantity and serving size
        const multiplier = item.quantity / (item.customFood?.servingSize?.amount || 1);
        
        this.totalNutrition.calories += (nutrition.calories || 0) * multiplier;
        this.totalNutrition.protein += (nutrition.protein || 0) * multiplier;
        this.totalNutrition.carbs += (nutrition.carbs || 0) * multiplier;
        this.totalNutrition.fat += (nutrition.fat || 0) * multiplier;
        this.totalNutrition.fiber += (nutrition.fiber || 0) * multiplier;
        this.totalNutrition.sugar += (nutrition.sugar || 0) * multiplier;
        this.totalNutrition.sodium += (nutrition.sodium || 0) * multiplier;
      }
    }
  }
  next();
});

// Static method to get daily nutrition summary
mealEntrySchema.statics.getDailyNutrition = async function(userId, date) {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const meals = await this.find({
    userId,
    date: { $gte: startOfDay, $lte: endOfDay }
  });

  const summary = {
    totalCalories: 0,
    totalProtein: 0,
    totalCarbs: 0,
    totalFat: 0,
    totalFiber: 0,
    totalSugar: 0,
    totalSodium: 0,
    meals: {
      breakfast: [],
      lunch: [],
      dinner: [],
      snack: []
    }
  };

  meals.forEach(meal => {
    summary.totalCalories += meal.totalNutrition.calories;
    summary.totalProtein += meal.totalNutrition.protein;
    summary.totalCarbs += meal.totalNutrition.carbs;
    summary.totalFat += meal.totalNutrition.fat;
    summary.totalFiber += meal.totalNutrition.fiber;
    summary.totalSugar += meal.totalNutrition.sugar;
    summary.totalSodium += meal.totalNutrition.sodium;
    
    summary.meals[meal.mealType].push(meal);
  });

  return summary;
};

// Create separate model for food items
const FoodItem = mongoose.model('FoodItem', foodItemSchema);

module.exports = {
  MealEntry: mongoose.model('MealEntry', mealEntrySchema),
  FoodItem
};

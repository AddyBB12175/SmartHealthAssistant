import React, { useState, useEffect } from 'react'
import { 
  Plus, 
  Apple, 
  Clock, 
  Utensils, 
  Search,
  Edit, 
  Trash2,
  Filter
} from 'lucide-react'
import { useHealth } from '../contexts/HealthContext'
import LoadingSpinner from '../components/LoadingSpinner'

const Diet = () => {
  const { meals, fetchMeals, addMeal, updateMeal, deleteMeal, loading } = useHealth()
  const [showForm, setShowForm] = useState(false)
  const [editingMeal, setEditingMeal] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterMealType, setFilterMealType] = useState('')

  const [formData, setFormData] = useState({
    mealType: 'breakfast',
    foodItems: [{ name: '', quantity: '', unit: 'g', calories: '' }],
    notes: ''
  })

  useEffect(() => {
    fetchMeals()
  }, [])

  const mealTypes = [
    { value: 'breakfast', label: 'Breakfast', icon: '🌅' },
    { value: 'lunch', label: 'Lunch', icon: '☀️' },
    { value: 'dinner', label: 'Dinner', icon: '🌙' },
    { value: 'snack', label: 'Snack', icon: '🍎' }
  ]

  const units = ['g', 'ml', 'cup', 'tbsp', 'tsp', 'piece', 'slice']

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleFoodItemChange = (index, field, value) => {
    const newFoodItems = [...formData.foodItems]
    newFoodItems[index][field] = value
    setFormData(prev => ({
      ...prev,
      foodItems: newFoodItems
    }))
  }

  const addFoodItem = () => {
    setFormData(prev => ({
      ...prev,
      foodItems: [...prev.foodItems, { name: '', quantity: '', unit: 'g', calories: '' }]
    }))
  }

  const removeFoodItem = (index) => {
    if (formData.foodItems.length > 1) {
      const newFoodItems = formData.foodItems.filter((_, i) => i !== index)
      setFormData(prev => ({
        ...prev,
        foodItems: newFoodItems
      }))
    }
  }

  const calculateTotalCalories = () => {
    return formData.foodItems.reduce((total, item) => {
      return total + (parseInt(item.calories) || 0)
    }, 0)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const mealData = {
      ...formData,
      date: new Date(),
      foodItems: formData.foodItems.map(item => ({
        customFood: {
          name: item.name,
          servingSize: { amount: 1, unit: item.unit },
          nutrition: {
            calories: parseInt(item.calories) || 0
          }
        },
        quantity: parseFloat(item.quantity) || 1,
        unit: item.unit
      }))
    }

    if (editingMeal) {
      const result = await updateMeal(editingMeal._id, mealData)
      if (result.success) {
        setEditingMeal(null)
        setShowForm(false)
        resetForm()
      }
    } else {
      const result = await addMeal(mealData)
      if (result.success) {
        setShowForm(false)
        resetForm()
      }
    }
  }

  const resetForm = () => {
    setFormData({
      mealType: 'breakfast',
      foodItems: [{ name: '', quantity: '', unit: 'g', calories: '' }],
      notes: ''
    })
  }

  const handleEdit = (meal) => {
    setEditingMeal(meal)
    setFormData({
      mealType: meal.mealType,
      foodItems: meal.foodItems.map(item => ({
        name: item.customFood?.name || item.foodItem?.name || '',
        quantity: item.quantity.toString(),
        unit: item.unit,
        calories: item.customFood?.nutrition?.calories?.toString() || item.foodItem?.nutrition?.calories?.toString() || ''
      })),
      notes: meal.notes || ''
    })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this meal?')) {
      await deleteMeal(id)
    }
  }

  const filteredMeals = meals.filter(meal => {
    const matchesSearch = meal.mealType.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         meal.notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         meal.foodItems.some(item => 
                           (item.customFood?.name || item.foodItem?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
                         )
    const matchesFilter = !filterMealType || meal.mealType === filterMealType
    return matchesSearch && matchesFilter
  })

  const getMealTypeInfo = (type) => {
    return mealTypes.find(mt => mt.value === type) || { label: type, icon: '🍽️' }
  }

  if (loading) {
    return <LoadingSpinner size="lg" className="mt-20" />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Diet & Nutrition</h1>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Log Meal
        </button>
      </div>

      {/* Search and Filter */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search meals or foods..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          <div className="sm:w-48">
            <select
              value={filterMealType}
              onChange={(e) => setFilterMealType(e.target.value)}
              className="input-field"
            >
              <option value="">All Meals</option>
              {mealTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.icon} {type.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Meal Form */}
      {showForm && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">
              {editingMeal ? 'Edit Meal' : 'Log New Meal'}
            </h2>
            <button
              onClick={() => {
                setShowForm(false)
                setEditingMeal(null)
                resetForm()
              }}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Meal Type</label>
              <select
                name="mealType"
                value={formData.mealType}
                onChange={handleChange}
                className="input-field"
                required
              >
                {mealTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.icon} {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="label">Food Items</label>
                <button
                  type="button"
                  onClick={addFoodItem}
                  className="text-sm text-primary-600 hover:text-primary-700"
                >
                  + Add Item
                </button>
              </div>
              
              <div className="space-y-3">
                {formData.foodItems.map((item, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-3 p-3 bg-gray-50 rounded-lg">
                    <div>
                      <input
                        type="text"
                        placeholder="Food name"
                        value={item.name}
                        onChange={(e) => handleFoodItemChange(index, 'name', e.target.value)}
                        className="input-field"
                        required
                      />
                    </div>
                    <div>
                      <input
                        type="number"
                        step="0.1"
                        placeholder="Quantity"
                        value={item.quantity}
                        onChange={(e) => handleFoodItemChange(index, 'quantity', e.target.value)}
                        className="input-field"
                        required
                      />
                    </div>
                    <div>
                      <select
                        value={item.unit}
                        onChange={(e) => handleFoodItemChange(index, 'unit', e.target.value)}
                        className="input-field"
                      >
                        {units.map(unit => (
                          <option key={unit} value={unit}>{unit}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        placeholder="Calories"
                        value={item.calories}
                        onChange={(e) => handleFoodItemChange(index, 'calories', e.target.value)}
                        className="input-field flex-1"
                      />
                      {formData.foodItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeFoodItem(index)}
                          className="p-2 text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-2 text-sm text-gray-600">
                Total Calories: <span className="font-medium">{calculateTotalCalories()}</span>
              </div>
            </div>

            <div>
              <label className="label">Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                className="input-field"
                rows="3"
                placeholder="Any additional notes about your meal..."
              />
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false)
                  setEditingMeal(null)
                  resetForm()
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                {editingMeal ? 'Update Meal' : 'Log Meal'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Meals List */}
      <div className="space-y-4">
        {filteredMeals.length === 0 ? (
          <div className="card text-center py-12">
            <Apple className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No meals logged</h3>
            <p className="text-gray-500 mb-4">
              {searchTerm || filterMealType 
                ? 'Try adjusting your search or filter criteria.'
                : 'Start logging your meals to track your nutrition.'
              }
            </p>
            {!searchTerm && !filterMealType && (
              <button
                onClick={() => setShowForm(true)}
                className="btn-primary"
              >
                Log Your First Meal
              </button>
            )}
          </div>
        ) : (
          filteredMeals.map((meal) => {
            const mealTypeInfo = getMealTypeInfo(meal.mealType)
            return (
              <div key={meal._id} className="card">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-3">
                      <div className="p-2 bg-green-100 rounded-lg mr-3">
                        <Utensils className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 flex items-center">
                          <span className="mr-2">{mealTypeInfo.icon}</span>
                          {mealTypeInfo.label}
                        </h3>
                        <p className="text-sm text-gray-500 flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          {new Date(meal.date).toLocaleDateString()} at{' '}
                          {new Date(meal.date).toLocaleTimeString([], { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="mb-3">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Food Items:</h4>
                      <div className="space-y-1">
                        {meal.foodItems.map((item, index) => (
                          <div key={index} className="flex items-center justify-between text-sm bg-gray-50 p-2 rounded">
                            <span className="font-medium">
                              {item.customFood?.name || item.foodItem?.name || 'Unknown food'}
                            </span>
                            <span className="text-gray-600">
                              {item.quantity} {item.unit}
                              {item.customFood?.nutrition?.calories && (
                                <span className="ml-2 text-primary-600">
                                  ({item.customFood.nutrition.calories} cal)
                                </span>
                              )}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Total Calories:</span>
                      <span className="text-sm font-bold text-primary-600">
                        {meal.totalNutrition?.calories || 0} cal
                      </span>
                    </div>

                    {meal.notes && (
                      <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                        {meal.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => handleEdit(meal)}
                      className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(meal._id)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default Diet

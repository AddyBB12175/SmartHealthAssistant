import React, { createContext, useContext, useReducer, useEffect } from 'react'
import axios from 'axios'

const HealthContext = createContext()

const initialState = {
  activities: [],
  meals: [],
  healthMetrics: [],
  sleepRecords: [],
  goals: [],
  dashboard: null,
  insights: null,
  loading: false,
  error: null
}

const healthReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      }
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        loading: false
      }
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null
      }
    case 'SET_ACTIVITIES':
      return {
        ...state,
        activities: action.payload,
        loading: false
      }
    case 'ADD_ACTIVITY':
      return {
        ...state,
        activities: [action.payload, ...state.activities]
      }
    case 'UPDATE_ACTIVITY':
      return {
        ...state,
        activities: state.activities.map(activity =>
          activity._id === action.payload._id ? action.payload : activity
        )
      }
    case 'DELETE_ACTIVITY':
      return {
        ...state,
        activities: state.activities.filter(activity => activity._id !== action.payload)
      }
    case 'SET_MEALS':
      return {
        ...state,
        meals: action.payload,
        loading: false
      }
    case 'ADD_MEAL':
      return {
        ...state,
        meals: [action.payload, ...state.meals]
      }
    case 'UPDATE_MEAL':
      return {
        ...state,
        meals: state.meals.map(meal =>
          meal._id === action.payload._id ? action.payload : meal
        )
      }
    case 'DELETE_MEAL':
      return {
        ...state,
        meals: state.meals.filter(meal => meal._id !== action.payload)
      }
    case 'SET_HEALTH_METRICS':
      return {
        ...state,
        healthMetrics: action.payload,
        loading: false
      }
    case 'ADD_HEALTH_METRIC':
      return {
        ...state,
        healthMetrics: [action.payload, ...state.healthMetrics]
      }
    case 'SET_SLEEP_RECORDS':
      return {
        ...state,
        sleepRecords: action.payload,
        loading: false
      }
    case 'ADD_SLEEP_RECORD':
      return {
        ...state,
        sleepRecords: [action.payload, ...state.sleepRecords]
      }
    case 'SET_GOALS':
      return {
        ...state,
        goals: action.payload,
        loading: false
      }
    case 'ADD_GOAL':
      return {
        ...state,
        goals: [action.payload, ...state.goals]
      }
    case 'UPDATE_GOAL':
      return {
        ...state,
        goals: state.goals.map(goal =>
          goal._id === action.payload._id ? action.payload : goal
        )
      }
    case 'SET_DASHBOARD':
      return {
        ...state,
        dashboard: action.payload,
        loading: false
      }
    case 'SET_INSIGHTS':
      return {
        ...state,
        insights: action.payload,
        loading: false
      }
    default:
      return state
  }
}

export const HealthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(healthReducer, initialState)

  // Activities
  const fetchActivities = async (params = {}) => {
    dispatch({ type: 'SET_LOADING', payload: true })
    try {
      const response = await axios.get('/api/activities', { params })
      dispatch({ type: 'SET_ACTIVITIES', payload: response.data.activities || [] })
    } catch (error) {
      console.error('Fetch activities error:', error)
      const errorMessage = error.response?.data?.message || 
                          error.message || 
                          'Failed to fetch activities'
      dispatch({ type: 'SET_ERROR', payload: errorMessage })
    }
  }

  const addActivity = async (activityData) => {
    try {
      const response = await axios.post('/api/activities', activityData)
      dispatch({ type: 'ADD_ACTIVITY', payload: response.data.activity })
      return { success: true }
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Failed to add activity' }
    }
  }

  const updateActivity = async (id, activityData) => {
    try {
      const response = await axios.put(`/api/activities/${id}`, activityData)
      dispatch({ type: 'UPDATE_ACTIVITY', payload: response.data.activity })
      return { success: true }
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Failed to update activity' }
    }
  }

  const deleteActivity = async (id) => {
    try {
      await axios.delete(`/api/activities/${id}`)
      dispatch({ type: 'DELETE_ACTIVITY', payload: id })
      return { success: true }
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Failed to delete activity' }
    }
  }

  // Meals
  const fetchMeals = async (params = {}) => {
    dispatch({ type: 'SET_LOADING', payload: true })
    try {
      const response = await axios.get('/api/diet/meals', { params })
      dispatch({ type: 'SET_MEALS', payload: response.data.meals })
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.message || 'Failed to fetch meals' })
    }
  }

  const addMeal = async (mealData) => {
    try {
      const response = await axios.post('/api/diet/meals', mealData)
      dispatch({ type: 'ADD_MEAL', payload: response.data.meal })
      return { success: true }
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Failed to add meal' }
    }
  }

  const updateMeal = async (id, mealData) => {
    try {
      const response = await axios.put(`/api/diet/meals/${id}`, mealData)
      dispatch({ type: 'UPDATE_MEAL', payload: response.data.meal })
      return { success: true }
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Failed to update meal' }
    }
  }

  const deleteMeal = async (id) => {
    try {
      await axios.delete(`/api/diet/meals/${id}`)
      dispatch({ type: 'DELETE_MEAL', payload: id })
      return { success: true }
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Failed to delete meal' }
    }
  }

  // Health Metrics
  const fetchHealthMetrics = async (params = {}) => {
    dispatch({ type: 'SET_LOADING', payload: true })
    try {
      const response = await axios.get('/api/health/metrics', { params })
      dispatch({ type: 'SET_HEALTH_METRICS', payload: response.data.metrics })
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.message || 'Failed to fetch health metrics' })
    }
  }

  const addHealthMetric = async (metricData) => {
    try {
      const response = await axios.post('/api/health/metrics', metricData)
      dispatch({ type: 'ADD_HEALTH_METRIC', payload: response.data.metric })
      return { success: true }
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Failed to add health metric' }
    }
  }

  // Sleep Records
  const fetchSleepRecords = async (params = {}) => {
    dispatch({ type: 'SET_LOADING', payload: true })
    try {
      const response = await axios.get('/api/health/sleep', { params })
      dispatch({ type: 'SET_SLEEP_RECORDS', payload: response.data.sleepRecords })
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.message || 'Failed to fetch sleep records' })
    }
  }

  const addSleepRecord = async (sleepData) => {
    try {
      const response = await axios.post('/api/health/sleep', sleepData)
      dispatch({ type: 'ADD_SLEEP_RECORD', payload: response.data.sleepRecord })
      return { success: true }
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Failed to add sleep record' }
    }
  }

  // Goals
  const fetchGoals = async (status = 'active') => {
    dispatch({ type: 'SET_LOADING', payload: true })
    try {
      const response = await axios.get('/api/health/goals', { params: { status } })
      dispatch({ type: 'SET_GOALS', payload: response.data.goals })
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.message || 'Failed to fetch goals' })
    }
  }

  const addGoal = async (goalData) => {
    try {
      const response = await axios.post('/api/health/goals', goalData)
      dispatch({ type: 'ADD_GOAL', payload: response.data.goal })
      return { success: true }
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Failed to add goal' }
    }
  }

  const updateGoal = async (id, goalData) => {
    try {
      const response = await axios.put(`/api/health/goals/${id}`, goalData)
      dispatch({ type: 'UPDATE_GOAL', payload: response.data.goal })
      return { success: true }
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Failed to update goal' }
    }
  }

  // Dashboard
  const fetchDashboard = async () => {
    dispatch({ type: 'SET_LOADING', payload: true })
    try {
      const response = await axios.get('/api/health/dashboard')
      dispatch({ type: 'SET_DASHBOARD', payload: response.data })
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.message || 'Failed to fetch dashboard' })
    }
  }

  // Insights
  const fetchInsights = async (days = 30) => {
    dispatch({ type: 'SET_LOADING', payload: true })
    try {
      const response = await axios.get('/api/health/insights', { params: { days } })
      dispatch({ type: 'SET_INSIGHTS', payload: response.data })
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.message || 'Failed to fetch insights' })
    }
  }

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' })
  }

  const value = {
    ...state,
    // Activities
    fetchActivities,
    addActivity,
    updateActivity,
    deleteActivity,
    // Meals
    fetchMeals,
    addMeal,
    updateMeal,
    deleteMeal,
    // Health Metrics
    fetchHealthMetrics,
    addHealthMetric,
    // Sleep Records
    fetchSleepRecords,
    addSleepRecord,
    // Goals
    fetchGoals,
    addGoal,
    updateGoal,
    // Dashboard & Insights
    fetchDashboard,
    fetchInsights,
    // Utils
    clearError
  }

  return (
    <HealthContext.Provider value={value}>
      {children}
    </HealthContext.Provider>
  )
}

export const useHealth = () => {
  const context = useContext(HealthContext)
  if (!context) {
    throw new Error('useHealth must be used within a HealthProvider')
  }
  return context
}

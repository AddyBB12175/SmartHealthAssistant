import React, { useState, useEffect } from 'react'
import { 
  Plus, 
  Activity, 
  Clock, 
  Flame, 
  MapPin, 
  Edit, 
  Trash2,
  Filter,
  Search
} from 'lucide-react'
import { useHealth } from '../contexts/HealthContext'
import LoadingSpinner from '../components/LoadingSpinner'

const Activities = () => {
  const { activities, fetchActivities, addActivity, updateActivity, deleteActivity, loading } = useHealth()
  const [showForm, setShowForm] = useState(false)
  const [editingActivity, setEditingActivity] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('')

  const [formData, setFormData] = useState({
    type: 'walking',
    duration: '',
    intensity: 'moderate',
    calories: '',
    distance: '',
    steps: '',
    notes: ''
  })

  useEffect(() => {
    fetchActivities()
  }, [])

  const activityTypes = [
    'walking', 'running', 'cycling', 'swimming', 'gym', 'yoga', 'dance', 'sports', 'other'
  ]

  const intensityLevels = [
    { value: 'low', label: 'Low', color: 'text-green-600' },
    { value: 'moderate', label: 'Moderate', color: 'text-yellow-600' },
    { value: 'high', label: 'High', color: 'text-red-600' }
  ]

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const activityData = {
      ...formData,
      date: new Date(),
      duration: parseInt(formData.duration),
      calories: formData.calories ? parseInt(formData.calories) : undefined,
      distance: formData.distance ? parseFloat(formData.distance) : undefined,
      steps: formData.steps ? parseInt(formData.steps) : undefined
    }

    if (editingActivity) {
      const result = await updateActivity(editingActivity._id, activityData)
      if (result.success) {
        setEditingActivity(null)
        setShowForm(false)
        resetForm()
      }
    } else {
      const result = await addActivity(activityData)
      if (result.success) {
        setShowForm(false)
        resetForm()
      }
    }
  }

  const resetForm = () => {
    setFormData({
      type: 'walking',
      duration: '',
      intensity: 'moderate',
      calories: '',
      distance: '',
      steps: '',
      notes: ''
    })
  }

  const handleEdit = (activity) => {
    setEditingActivity(activity)
    setFormData({
      type: activity.type,
      duration: activity.duration.toString(),
      intensity: activity.intensity,
      calories: activity.calories?.toString() || '',
      distance: activity.distance?.toString() || '',
      steps: activity.steps?.toString() || '',
      notes: activity.notes || ''
    })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this activity?')) {
      await deleteActivity(id)
    }
  }

  const filteredActivities = activities.filter(activity => {
    const matchesSearch = activity.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         activity.notes?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = !filterType || activity.type === filterType
    return matchesSearch && matchesFilter
  })

  const getIntensityColor = (intensity) => {
    const level = intensityLevels.find(l => l.value === intensity)
    return level?.color || 'text-gray-600'
  }

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  }

  if (loading) {
    return <LoadingSpinner size="lg" className="mt-20" />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Activities</h1>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Activity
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
                placeholder="Search activities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          <div className="sm:w-48">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="input-field"
            >
              <option value="">All Types</option>
              {activityTypes.map(type => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Activity Form */}
      {showForm && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">
              {editingActivity ? 'Edit Activity' : 'Add New Activity'}
            </h2>
            <button
              onClick={() => {
                setShowForm(false)
                setEditingActivity(null)
                resetForm()
              }}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Activity Type</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="input-field"
                  required
                >
                  {activityTypes.map(type => (
                    <option key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Duration (minutes)</label>
                <input
                  type="number"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="30"
                  required
                />
              </div>

              <div>
                <label className="label">Intensity</label>
                <select
                  name="intensity"
                  value={formData.intensity}
                  onChange={handleChange}
                  className="input-field"
                >
                  {intensityLevels.map(level => (
                    <option key={level.value} value={level.value}>
                      {level.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Calories Burned</label>
                <input
                  type="number"
                  name="calories"
                  value={formData.calories}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="300"
                />
              </div>

              <div>
                <label className="label">Distance (km)</label>
                <input
                  type="number"
                  step="0.1"
                  name="distance"
                  value={formData.distance}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="5.0"
                />
              </div>

              <div>
                <label className="label">Steps</label>
                <input
                  type="number"
                  name="steps"
                  value={formData.steps}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="5000"
                />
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
                placeholder="Any additional notes about your activity..."
              />
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false)
                  setEditingActivity(null)
                  resetForm()
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                {editingActivity ? 'Update Activity' : 'Add Activity'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Activities List */}
      <div className="space-y-4">
        {filteredActivities.length === 0 ? (
          <div className="card text-center py-12">
            <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No activities found</h3>
            <p className="text-gray-500 mb-4">
              {searchTerm || filterType 
                ? 'Try adjusting your search or filter criteria.'
                : 'Start tracking your activities to see them here.'
              }
            </p>
            {!searchTerm && !filterType && (
              <button
                onClick={() => setShowForm(true)}
                className="btn-primary"
              >
                Add Your First Activity
              </button>
            )}
          </div>
        ) : (
          filteredActivities.map((activity) => (
            <div key={activity._id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center mb-2">
                    <div className="p-2 bg-primary-100 rounded-lg mr-3">
                      <Activity className="h-5 w-5 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 capitalize">
                        {activity.type}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {new Date(activity.date).toLocaleDateString()} at{' '}
                        {new Date(activity.date).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                    <div className="flex items-center text-sm">
                      <Clock className="h-4 w-4 text-gray-400 mr-2" />
                      <span>{formatDuration(activity.duration)}</span>
                    </div>
                    
                    {activity.calories && (
                      <div className="flex items-center text-sm">
                        <Flame className="h-4 w-4 text-gray-400 mr-2" />
                        <span>{activity.calories} cal</span>
                      </div>
                    )}
                    
                    {activity.distance && (
                      <div className="flex items-center text-sm">
                        <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                        <span>{activity.distance} km</span>
                      </div>
                    )}
                    
                    {activity.steps && (
                      <div className="flex items-center text-sm">
                        <Activity className="h-4 w-4 text-gray-400 mr-2" />
                        <span>{activity.steps.toLocaleString()} steps</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center mb-2">
                    <span className={`text-sm font-medium ${getIntensityColor(activity.intensity)}`}>
                      {activity.intensity.charAt(0).toUpperCase() + activity.intensity.slice(1)} intensity
                    </span>
                  </div>

                  {activity.notes && (
                    <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                      {activity.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  <button
                    onClick={() => handleEdit(activity)}
                    className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(activity._id)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Activities

import React, { useState, useEffect } from 'react'
import { 
  Plus, 
  Heart, 
  Weight, 
  Activity, 
  Moon, 
  Target,
  Edit, 
  Trash2,
  TrendingUp,
  Calendar
} from 'lucide-react'
import { useHealth } from '../contexts/HealthContext'
import LoadingSpinner from '../components/LoadingSpinner'

const Health = () => {
  const { 
    healthMetrics, 
    sleepRecords, 
    goals, 
    fetchHealthMetrics, 
    fetchSleepRecords, 
    fetchGoals,
    addHealthMetric,
    addSleepRecord,
    addGoal,
    updateGoal,
    loading 
  } = useHealth()
  
  const [activeTab, setActiveTab] = useState('metrics')
  const [showMetricForm, setShowMetricForm] = useState(false)
  const [showSleepForm, setShowSleepForm] = useState(false)
  const [showGoalForm, setShowGoalForm] = useState(false)
  const [editingItem, setEditingItem] = useState(null)

  const [metricForm, setMetricForm] = useState({
    type: 'weight',
    value: { numeric: '', text: '', unit: 'kg' },
    notes: ''
  })

  const [sleepForm, setSleepForm] = useState({
    bedtime: '',
    wakeTime: '',
    sleepQuality: 5,
    notes: ''
  })

  const [goalForm, setGoalForm] = useState({
    title: '',
    description: '',
    type: 'weight',
    targetValue: '',
    unit: 'kg',
    targetDate: '',
    milestones: []
  })

  useEffect(() => {
    fetchHealthMetrics()
    fetchSleepRecords()
    fetchGoals()
  }, [])

  const metricTypes = [
    { value: 'weight', label: 'Weight', icon: Weight, unit: 'kg' },
    { value: 'blood-pressure', label: 'Blood Pressure', icon: Heart, unit: 'mmHg' },
    { value: 'heart-rate', label: 'Heart Rate', icon: Heart, unit: 'bpm' },
    { value: 'mood', label: 'Mood', icon: Heart, unit: '1-10' },
    { value: 'energy', label: 'Energy Level', icon: Activity, unit: '1-10' },
    { value: 'stress', label: 'Stress Level', icon: Heart, unit: '1-10' },
    { value: 'hydration', label: 'Water Intake', icon: Heart, unit: 'glasses' }
  ]

  const goalTypes = [
    { value: 'weight', label: 'Weight Management' },
    { value: 'fitness', label: 'Fitness' },
    { value: 'nutrition', label: 'Nutrition' },
    { value: 'sleep', label: 'Sleep' },
    { value: 'mental-health', label: 'Mental Health' }
  ]

  const handleMetricSubmit = async (e) => {
    e.preventDefault()
    const result = await addHealthMetric({
      ...metricForm,
      value: {
        numeric: metricForm.value.numeric ? parseFloat(metricForm.value.numeric) : undefined,
        text: metricForm.value.text,
        unit: metricForm.value.unit
      }
    })
    if (result.success) {
      setShowMetricForm(false)
      setMetricForm({ type: 'weight', value: { numeric: '', text: '', unit: 'kg' }, notes: '' })
    }
  }

  const handleSleepSubmit = async (e) => {
    e.preventDefault()
    const bedtime = new Date(sleepForm.bedtime)
    const wakeTime = new Date(sleepForm.wakeTime)
    const totalSleepTime = Math.round((wakeTime - bedtime) / (1000 * 60)) // in minutes

    const result = await addSleepRecord({
      ...sleepForm,
      bedtime,
      wakeTime,
      totalSleepTime,
      sleepEfficiency: 85 // Default value
    })
    if (result.success) {
      setShowSleepForm(false)
      setSleepForm({ bedtime: '', wakeTime: '', sleepQuality: 5, notes: '' })
    }
  }

  const handleGoalSubmit = async (e) => {
    e.preventDefault()
    const result = await addGoal({
      ...goalForm,
      targetValue: parseFloat(goalForm.targetValue),
      targetDate: new Date(goalForm.targetDate)
    })
    if (result.success) {
      setShowGoalForm(false)
      setGoalForm({ title: '', description: '', type: 'weight', targetValue: '', unit: 'kg', targetDate: '', milestones: [] })
    }
  }

  const getMetricIcon = (type) => {
    const metric = metricTypes.find(m => m.value === type)
    return metric ? metric.icon : Heart
  }

  const formatMetricValue = (metric) => {
    if (metric.value.numeric) {
      return `${metric.value.numeric} ${metric.value.unit || ''}`
    }
    return metric.value.text || 'N/A'
  }

  if (loading) {
    return <LoadingSpinner size="lg" className="mt-20" />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Health & Wellness</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => setShowMetricForm(true)}
            className="btn-primary flex items-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Metric
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'metrics', label: 'Health Metrics', icon: Heart },
            { id: 'sleep', label: 'Sleep', icon: Moon },
            { id: 'goals', label: 'Goals', icon: Target }
          ].map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {tab.label}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Health Metrics Tab */}
      {activeTab === 'metrics' && (
        <div className="space-y-6">
          {/* Add Metric Form */}
          {showMetricForm && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Add Health Metric</h2>
                <button
                  onClick={() => setShowMetricForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleMetricSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Metric Type</label>
                    <select
                      value={metricForm.type}
                      onChange={(e) => setMetricForm(prev => ({
                        ...prev,
                        type: e.target.value,
                        value: { ...prev.value, unit: metricTypes.find(m => m.value === e.target.value)?.unit || '' }
                      }))}
                      className="input-field"
                    >
                      {metricTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="label">Value</label>
                    <input
                      type="number"
                      step="0.1"
                      value={metricForm.value.numeric}
                      onChange={(e) => setMetricForm(prev => ({
                        ...prev,
                        value: { ...prev.value, numeric: e.target.value }
                      }))}
                      className="input-field"
                      placeholder="Enter value"
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Notes</label>
                  <textarea
                    value={metricForm.notes}
                    onChange={(e) => setMetricForm(prev => ({ ...prev, notes: e.target.value }))}
                    className="input-field"
                    rows="3"
                    placeholder="Any additional notes..."
                  />
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowMetricForm(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Add Metric
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Metrics List */}
          <div className="space-y-4">
            {healthMetrics.length === 0 ? (
              <div className="card text-center py-12">
                <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No health metrics recorded</h3>
                <p className="text-gray-500 mb-4">Start tracking your health metrics to monitor your wellness journey.</p>
                <button
                  onClick={() => setShowMetricForm(true)}
                  className="btn-primary"
                >
                  Add Your First Metric
                </button>
              </div>
            ) : (
              healthMetrics.map((metric) => {
                const Icon = getMetricIcon(metric.type)
                return (
                  <div key={metric._id} className="card">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="p-3 bg-primary-100 rounded-lg mr-4">
                          <Icon className="h-6 w-6 text-primary-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 capitalize">
                            {metric.type.replace('-', ' ')}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {new Date(metric.date).toLocaleDateString()} at{' '}
                            {new Date(metric.date).toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-gray-900">
                          {formatMetricValue(metric)}
                        </p>
                        {metric.notes && (
                          <p className="text-sm text-gray-500 mt-1">{metric.notes}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}

      {/* Sleep Tab */}
      {activeTab === 'sleep' && (
        <div className="space-y-6">
          {/* Add Sleep Form */}
          {showSleepForm && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Log Sleep</h2>
                <button
                  onClick={() => setShowSleepForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSleepSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Bedtime</label>
                    <input
                      type="datetime-local"
                      value={sleepForm.bedtime}
                      onChange={(e) => setSleepForm(prev => ({ ...prev, bedtime: e.target.value }))}
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="label">Wake Time</label>
                    <input
                      type="datetime-local"
                      value={sleepForm.wakeTime}
                      onChange={(e) => setSleepForm(prev => ({ ...prev, wakeTime: e.target.value }))}
                      className="input-field"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Sleep Quality (1-10)</label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={sleepForm.sleepQuality}
                    onChange={(e) => setSleepForm(prev => ({ ...prev, sleepQuality: parseInt(e.target.value) }))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-gray-500 mt-1">
                    <span>Poor</span>
                    <span className="font-medium">{sleepForm.sleepQuality}</span>
                    <span>Excellent</span>
                  </div>
                </div>

                <div>
                  <label className="label">Notes</label>
                  <textarea
                    value={sleepForm.notes}
                    onChange={(e) => setSleepForm(prev => ({ ...prev, notes: e.target.value }))}
                    className="input-field"
                    rows="3"
                    placeholder="Any notes about your sleep..."
                  />
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowSleepForm(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Log Sleep
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="flex justify-end">
            <button
              onClick={() => setShowSleepForm(true)}
              className="btn-primary flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Log Sleep
            </button>
          </div>

          {/* Sleep Records */}
          <div className="space-y-4">
            {sleepRecords.length === 0 ? (
              <div className="card text-center py-12">
                <Moon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No sleep records</h3>
                <p className="text-gray-500 mb-4">Start tracking your sleep to improve your rest quality.</p>
                <button
                  onClick={() => setShowSleepForm(true)}
                  className="btn-primary"
                >
                  Log Your First Sleep
                </button>
              </div>
            ) : (
              sleepRecords.map((record) => (
                <div key={record._id} className="card">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="p-3 bg-blue-100 rounded-lg mr-4">
                        <Moon className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Sleep Record</h3>
                        <p className="text-sm text-gray-500">
                          {new Date(record.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-gray-900">
                        {Math.floor(record.totalSleepTime / 60)}h {record.totalSleepTime % 60}m
                      </p>
                      <p className="text-sm text-gray-500">
                        Quality: {record.sleepQuality}/10
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Goals Tab */}
      {activeTab === 'goals' && (
        <div className="space-y-6">
          {/* Add Goal Form */}
          {showGoalForm && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Create Health Goal</h2>
                <button
                  onClick={() => setShowGoalForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleGoalSubmit} className="space-y-4">
                <div>
                  <label className="label">Goal Title</label>
                  <input
                    type="text"
                    value={goalForm.title}
                    onChange={(e) => setGoalForm(prev => ({ ...prev, title: e.target.value }))}
                    className="input-field"
                    placeholder="e.g., Lose 5kg"
                    required
                  />
                </div>

                <div>
                  <label className="label">Description</label>
                  <textarea
                    value={goalForm.description}
                    onChange={(e) => setGoalForm(prev => ({ ...prev, description: e.target.value }))}
                    className="input-field"
                    rows="3"
                    placeholder="Describe your goal..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="label">Goal Type</label>
                    <select
                      value={goalForm.type}
                      onChange={(e) => setGoalForm(prev => ({ ...prev, type: e.target.value }))}
                      className="input-field"
                    >
                      {goalTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="label">Target Value</label>
                    <input
                      type="number"
                      step="0.1"
                      value={goalForm.targetValue}
                      onChange={(e) => setGoalForm(prev => ({ ...prev, targetValue: e.target.value }))}
                      className="input-field"
                      placeholder="5"
                      required
                    />
                  </div>

                  <div>
                    <label className="label">Unit</label>
                    <input
                      type="text"
                      value={goalForm.unit}
                      onChange={(e) => setGoalForm(prev => ({ ...prev, unit: e.target.value }))}
                      className="input-field"
                      placeholder="kg"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Target Date</label>
                  <input
                    type="date"
                    value={goalForm.targetDate}
                    onChange={(e) => setGoalForm(prev => ({ ...prev, targetDate: e.target.value }))}
                    className="input-field"
                    required
                  />
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowGoalForm(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Create Goal
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="flex justify-end">
            <button
              onClick={() => setShowGoalForm(true)}
              className="btn-primary flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Goal
            </button>
          </div>

          {/* Goals List */}
          <div className="space-y-4">
            {goals.length === 0 ? (
              <div className="card text-center py-12">
                <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No health goals set</h3>
                <p className="text-gray-500 mb-4">Create your first health goal to start your wellness journey.</p>
                <button
                  onClick={() => setShowGoalForm(true)}
                  className="btn-primary"
                >
                  Create Your First Goal
                </button>
              </div>
            ) : (
              goals.map((goal) => (
                <div key={goal._id} className="card">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="p-3 bg-purple-100 rounded-lg mr-4">
                        <Target className="h-6 w-6 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{goal.title}</h3>
                        <p className="text-sm text-gray-500">
                          Target: {goal.targetValue} {goal.unit} by {new Date(goal.targetDate).toLocaleDateString()}
                        </p>
                        {goal.description && (
                          <p className="text-sm text-gray-600 mt-1">{goal.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-gray-900">{goal.progress}%</p>
                      <div className="progress-bar w-24 mt-2">
                        <div 
                          className="progress-fill" 
                          style={{ width: `${goal.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Health
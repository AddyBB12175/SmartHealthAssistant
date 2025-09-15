import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Activity, 
  Apple, 
  Heart, 
  TrendingUp, 
  Target,
  Calendar,
  Clock,
  Zap
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useHealth } from '../contexts/HealthContext'
import LoadingSpinner from '../components/LoadingSpinner'

const Home = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { dashboard, fetchDashboard, loading } = useHealth()

  useEffect(() => {
    fetchDashboard()
  }, [])

  const quickActions = [
    {
      title: 'Log Activity',
      description: 'Record your workout or exercise',
      icon: Activity,
      color: 'bg-blue-500',
      href: '/activities'
    },
    {
      title: 'Add Meal',
      description: 'Track your food intake',
      icon: Apple,
      color: 'bg-green-500',
      href: '/diet'
    },
    {
      title: 'Health Metrics',
      description: 'Record weight, mood, etc.',
      icon: Heart,
      color: 'bg-red-500',
      href: '/health'
    },
    {
      title: 'Set Goals',
      description: 'Create health goals',
      icon: Target,
      color: 'bg-purple-500',
      href: '/health'
    }
  ]

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  }

  if (loading) {
    return <LoadingSpinner size="lg" className="mt-20" />
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-primary rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          {getGreeting()}, {user?.name?.split(' ')[0]}! 👋
        </h1>
        <p className="text-primary-100">
          Ready to take charge of your health today?
        </p>
      </div>

      {/* Quick Stats */}
      {dashboard && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="metric-card">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Activity className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="stat-label">Activities</p>
                <p className="stat-value">{dashboard.summary?.totalMetrics || 0}</p>
              </div>
            </div>
          </div>

          <div className="metric-card">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <Apple className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="stat-label">Meals Today</p>
                <p className="stat-value">{dashboard.summary?.totalSleepRecords || 0}</p>
              </div>
            </div>
          </div>

          <div className="metric-card">
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <Heart className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="stat-label">Health Records</p>
                <p className="stat-value">{dashboard.summary?.totalSleepRecords || 0}</p>
              </div>
            </div>
          </div>

          <div className="metric-card">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Target className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="stat-label">Active Goals</p>
                <p className="stat-value">{dashboard.summary?.activeGoalsCount || 0}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <button
                key={action.title}
                onClick={() => navigate(action.href)}
                className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:shadow-md transition-all duration-200 text-left group"
              >
                <div className={`inline-flex p-3 rounded-lg ${action.color} mb-3 group-hover:scale-110 transition-transform duration-200`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-medium text-gray-900 mb-1">{action.title}</h3>
                <p className="text-sm text-gray-500">{action.description}</p>
              </button>
            )
          })}
        </div>
      </div>

      {/* Recent Activity */}
      {dashboard && (dashboard.recentMetrics?.length > 0 || dashboard.recentSleep?.length > 0) && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {dashboard.recentMetrics?.slice(0, 3).map((metric) => (
              <div key={metric.id} className="flex items-center p-3 bg-gray-50 rounded-lg">
                <div className="p-2 bg-primary-100 rounded-lg">
                  <Heart className="h-4 w-4 text-primary-600" />
                </div>
                <div className="ml-3 flex-1">
                  <p className="text-sm font-medium text-gray-900 capitalize">
                    {metric.type.replace('-', ' ')} recorded
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(metric.date).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-sm font-medium text-gray-900">
                  {metric.value.numeric ? `${metric.value.numeric} ${metric.value.unit || ''}` : metric.value.text}
                </div>
              </div>
            ))}
            
            {dashboard.recentSleep?.slice(0, 2).map((sleep) => (
              <div key={sleep.id} className="flex items-center p-3 bg-gray-50 rounded-lg">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Clock className="h-4 w-4 text-blue-600" />
                </div>
                <div className="ml-3 flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    Sleep recorded
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(sleep.date).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-sm font-medium text-gray-900">
                  {Math.floor(sleep.totalSleepTime / 60)}h {sleep.totalSleepTime % 60}m
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Goals */}
      {dashboard && dashboard.activeGoals?.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Active Goals</h2>
          <div className="space-y-4">
            {dashboard.activeGoals.slice(0, 3).map((goal) => (
              <div key={goal.id} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-gray-900">{goal.title}</h3>
                  <span className="text-sm text-gray-500">{goal.progress}%</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${goal.progress}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Target: {goal.targetValue} {goal.unit} by {new Date(goal.targetDate).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Health Tips */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4 flex items-center">
          <Zap className="h-5 w-5 text-yellow-500 mr-2" />
          Health Tips
        </h2>
        <div className="space-y-3">
          <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-400">
            <p className="text-sm text-blue-800">
              <strong>Stay Hydrated:</strong> Aim for 8 glasses of water per day to maintain optimal health.
            </p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-400">
            <p className="text-sm text-green-800">
              <strong>Move More:</strong> Take a 5-minute walk every hour to boost your energy and focus.
            </p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-purple-400">
            <p className="text-sm text-purple-800">
              <strong>Quality Sleep:</strong> Maintain a consistent sleep schedule for better recovery and mood.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home

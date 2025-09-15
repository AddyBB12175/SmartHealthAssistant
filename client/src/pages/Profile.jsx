import React, { useState, useEffect } from 'react'
import { 
  User, 
  Mail, 
  Calendar, 
  Ruler, 
  Weight, 
  Activity, 
  Target,
  Save,
  Eye,
  EyeOff,
  Settings
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'

const Profile = () => {
  const { user, updateProfile, changePassword, loading } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [profileData, setProfileData] = useState({
    name: '',
    profile: {
      age: '',
      gender: '',
      height: '',
      weight: '',
      activityLevel: 'moderately-active',
      goals: 'maintain-weight'
    },
    preferences: {
      units: {
        weight: 'kg',
        height: 'cm',
        temperature: 'celsius'
      },
      notifications: {
        email: true,
        push: true,
        reminders: true
      },
      privacy: {
        shareData: false,
        publicProfile: false
      }
    }
  })

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        profile: {
          age: user.profile?.age || '',
          gender: user.profile?.gender || '',
          height: user.profile?.height || '',
          weight: user.profile?.weight || '',
          activityLevel: user.profile?.activityLevel || 'moderately-active',
          goals: user.profile?.goals || 'maintain-weight'
        },
        preferences: {
          units: {
            weight: user.preferences?.units?.weight || 'kg',
            height: user.preferences?.units?.height || 'cm',
            temperature: user.preferences?.units?.temperature || 'celsius'
          },
          notifications: {
            email: user.preferences?.notifications?.email ?? true,
            push: user.preferences?.notifications?.push ?? true,
            reminders: user.preferences?.notifications?.reminders ?? true
          },
          privacy: {
            shareData: user.preferences?.privacy?.shareData ?? false,
            publicProfile: user.preferences?.privacy?.publicProfile ?? false
          }
        }
      })
    }
  }, [user])

  const activityLevels = [
    { value: 'sedentary', label: 'Sedentary (little to no exercise)' },
    { value: 'lightly-active', label: 'Lightly Active (light exercise 1-3 days/week)' },
    { value: 'moderately-active', label: 'Moderately Active (moderate exercise 3-5 days/week)' },
    { value: 'very-active', label: 'Very Active (hard exercise 6-7 days/week)' },
    { value: 'extremely-active', label: 'Extremely Active (very hard exercise, physical job)' }
  ]

  const healthGoals = [
    { value: 'lose-weight', label: 'Lose Weight' },
    { value: 'maintain-weight', label: 'Maintain Weight' },
    { value: 'gain-weight', label: 'Gain Weight' },
    { value: 'build-muscle', label: 'Build Muscle' },
    { value: 'improve-fitness', label: 'Improve Fitness' }
  ]

  const handleProfileChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.')
      setProfileData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }))
    } else if (field.includes('.')) {
      const [parent, child, grandchild] = field.split('.')
      setProfileData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: {
            ...prev[parent][child],
            [grandchild]: value
          }
        }
      }))
    } else {
      setProfileData(prev => ({
        ...prev,
        [field]: value
      }))
    }
  }

  const handlePasswordChange = (field, value) => {
    setPasswordData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const validateProfile = () => {
    const newErrors = {}

    if (!profileData.name.trim()) {
      newErrors.name = 'Name is required'
    }

    if (profileData.profile.age && (profileData.profile.age < 13 || profileData.profile.age > 120)) {
      newErrors.age = 'Age must be between 13 and 120'
    }

    if (profileData.profile.height && (profileData.profile.height < 100 || profileData.profile.height > 250)) {
      newErrors.height = 'Height must be between 100cm and 250cm'
    }

    if (profileData.profile.weight && (profileData.profile.weight < 30 || profileData.profile.weight > 300)) {
      newErrors.weight = 'Weight must be between 30kg and 300kg'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validatePassword = () => {
    const newErrors = {}

    if (!passwordData.currentPassword) {
      newErrors.currentPassword = 'Current password is required'
    }

    if (!passwordData.newPassword) {
      newErrors.newPassword = 'New password is required'
    } else if (passwordData.newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters'
    }

    if (!passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your new password'
    } else if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateProfile()) return

    const result = await updateProfile(profileData)
    if (result.success) {
      setSuccess('Profile updated successfully!')
      setTimeout(() => setSuccess(''), 3000)
    } else {
      setErrors({ general: result.error })
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    
    if (!validatePassword()) return

    const result = await changePassword(passwordData.currentPassword, passwordData.newPassword)
    if (result.success) {
      setSuccess('Password changed successfully!')
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setShowPasswordForm(false)
      setTimeout(() => setSuccess(''), 3000)
    } else {
      setErrors({ general: result.error })
    }
  }

  const calculateBMI = () => {
    if (profileData.profile.height && profileData.profile.weight) {
      const heightInMeters = profileData.profile.height / 100
      return (profileData.profile.weight / (heightInMeters * heightInMeters)).toFixed(1)
    }
    return null
  }

  const calculateBMR = () => {
    if (profileData.profile.age && profileData.profile.height && profileData.profile.weight && profileData.profile.gender) {
      const { age, height, weight, gender } = profileData.profile
      
      if (gender === 'male') {
        return Math.round(88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age))
      } else {
        return Math.round(447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age))
      }
    }
    return null
  }

  if (loading) {
    return <LoadingSpinner size="lg" className="mt-20" />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>
      </div>

      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-lg">
          {success}
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'profile', label: 'Profile', icon: User },
            { id: 'preferences', label: 'Preferences', icon: Settings },
            { id: 'security', label: 'Security', icon: Settings }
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

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Form */}
          <div className="lg:col-span-2">
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">Personal Information</h2>
              
              <form onSubmit={handleProfileSubmit} className="space-y-4">
                {errors.general && (
                  <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                    {errors.general}
                  </div>
                )}

                <div>
                  <label className="label">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      value={profileData.name}
                      onChange={(e) => handleProfileChange('name', e.target.value)}
                      className={`input-field pl-10 ${errors.name ? 'border-red-300 focus:ring-red-500' : ''}`}
                      required
                    />
                  </div>
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label className="label">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="email"
                      value={user?.email || ''}
                      className="input-field pl-10 bg-gray-50"
                      disabled
                    />
                  </div>
                  <p className="mt-1 text-sm text-gray-500">Email cannot be changed</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Age</label>
                    <input
                      type="number"
                      min="13"
                      max="120"
                      value={profileData.profile.age}
                      onChange={(e) => handleProfileChange('profile.age', e.target.value)}
                      className={`input-field ${errors.age ? 'border-red-300 focus:ring-red-500' : ''}`}
                    />
                    {errors.age && (
                      <p className="mt-1 text-sm text-red-600">{errors.age}</p>
                    )}
                  </div>

                  <div>
                    <label className="label">Gender</label>
                    <select
                      value={profileData.profile.gender}
                      onChange={(e) => handleProfileChange('profile.gender', e.target.value)}
                      className="input-field"
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                      <option value="prefer-not-to-say">Prefer not to say</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Height (cm)</label>
                    <input
                      type="number"
                      min="100"
                      max="250"
                      value={profileData.profile.height}
                      onChange={(e) => handleProfileChange('profile.height', e.target.value)}
                      className={`input-field ${errors.height ? 'border-red-300 focus:ring-red-500' : ''}`}
                    />
                    {errors.height && (
                      <p className="mt-1 text-sm text-red-600">{errors.height}</p>
                    )}
                  </div>

                  <div>
                    <label className="label">Weight (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="30"
                      max="300"
                      value={profileData.profile.weight}
                      onChange={(e) => handleProfileChange('profile.weight', e.target.value)}
                      className={`input-field ${errors.weight ? 'border-red-300 focus:ring-red-500' : ''}`}
                    />
                    {errors.weight && (
                      <p className="mt-1 text-sm text-red-600">{errors.weight}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="label">Activity Level</label>
                  <select
                    value={profileData.profile.activityLevel}
                    onChange={(e) => handleProfileChange('profile.activityLevel', e.target.value)}
                    className="input-field"
                  >
                    {activityLevels.map(level => (
                      <option key={level.value} value={level.value}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label">Health Goals</label>
                  <select
                    value={profileData.profile.goals}
                    onChange={(e) => handleProfileChange('profile.goals', e.target.value)}
                    className="input-field"
                  >
                    {healthGoals.map(goal => (
                      <option key={goal.value} value={goal.value}>
                        {goal.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end">
                  <button type="submit" className="btn-primary flex items-center">
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Health Stats */}
          <div className="space-y-6">
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Health Statistics</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="p-2 bg-blue-100 rounded-lg mr-3">
                      <Weight className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">BMI</p>
                      <p className="text-xs text-gray-500">Body Mass Index</p>
                    </div>
                  </div>
                  <span className="text-lg font-bold text-gray-900">
                    {calculateBMI() || 'N/A'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="p-2 bg-green-100 rounded-lg mr-3">
                      <Activity className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">BMR</p>
                      <p className="text-xs text-gray-500">Basal Metabolic Rate</p>
                    </div>
                  </div>
                  <span className="text-lg font-bold text-gray-900">
                    {calculateBMR() ? `${calculateBMR()} cal/day` : 'N/A'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="p-2 bg-purple-100 rounded-lg mr-3">
                      <Target className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Goal</p>
                      <p className="text-xs text-gray-500">Health Objective</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-gray-900 capitalize">
                    {profileData.profile.goals?.replace('-', ' ') || 'Not set'}
                  </span>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Account Info</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Member since</span>
                  <span className="text-sm font-medium text-gray-900">
                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Last login</span>
                  <span className="text-sm font-medium text-gray-900">
                    {user?.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preferences Tab */}
      {activeTab === 'preferences' && (
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Preferences</h2>
          
          <form onSubmit={handleProfileSubmit} className="space-y-6">
            <div>
              <h3 className="text-md font-medium text-gray-900 mb-3">Units</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="label">Weight</label>
                  <select
                    value={profileData.preferences.units.weight}
                    onChange={(e) => handleProfileChange('preferences.units.weight', e.target.value)}
                    className="input-field"
                  >
                    <option value="kg">Kilograms (kg)</option>
                    <option value="lbs">Pounds (lbs)</option>
                  </select>
                </div>
                <div>
                  <label className="label">Height</label>
                  <select
                    value={profileData.preferences.units.height}
                    onChange={(e) => handleProfileChange('preferences.units.height', e.target.value)}
                    className="input-field"
                  >
                    <option value="cm">Centimeters (cm)</option>
                    <option value="ft">Feet (ft)</option>
                  </select>
                </div>
                <div>
                  <label className="label">Temperature</label>
                  <select
                    value={profileData.preferences.units.temperature}
                    onChange={(e) => handleProfileChange('preferences.units.temperature', e.target.value)}
                    className="input-field"
                  >
                    <option value="celsius">Celsius (°C)</option>
                    <option value="fahrenheit">Fahrenheit (°F)</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-md font-medium text-gray-900 mb-3">Notifications</h3>
              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={profileData.preferences.notifications.email}
                    onChange={(e) => handleProfileChange('preferences.notifications.email', e.target.checked)}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">Email notifications</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={profileData.preferences.notifications.push}
                    onChange={(e) => handleProfileChange('preferences.notifications.push', e.target.checked)}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">Push notifications</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={profileData.preferences.notifications.reminders}
                    onChange={(e) => handleProfileChange('preferences.notifications.reminders', e.target.checked)}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">Reminder notifications</span>
                </label>
              </div>
            </div>

            <div>
              <h3 className="text-md font-medium text-gray-900 mb-3">Privacy</h3>
              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={profileData.preferences.privacy.shareData}
                    onChange={(e) => handleProfileChange('preferences.privacy.shareData', e.target.checked)}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">Share anonymous data for research</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={profileData.preferences.privacy.publicProfile}
                    onChange={(e) => handleProfileChange('preferences.privacy.publicProfile', e.target.checked)}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">Make profile public</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" className="btn-primary flex items-center">
                <Save className="h-4 w-4 mr-2" />
                Save Preferences
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Security</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-md font-medium text-gray-900 mb-3">Change Password</h3>
              <button
                onClick={() => setShowPasswordForm(!showPasswordForm)}
                className="btn-outline"
              >
                Change Password
              </button>
            </div>

            {showPasswordForm && (
              <form onSubmit={handlePasswordSubmit} className="space-y-4 border-t pt-6">
                {errors.general && (
                  <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                    {errors.general}
                  </div>
                )}

                <div>
                  <label className="label">Current Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={passwordData.currentPassword}
                      onChange={(e) => handlePasswordChange('currentPassword', e.target.value)}
                      className={`input-field pr-10 ${errors.currentPassword ? 'border-red-300 focus:ring-red-500' : ''}`}
                      required
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-gray-400" />
                      ) : (
                        <Eye className="h-4 w-4 text-gray-400" />
                      )}
                    </button>
                  </div>
                  {errors.currentPassword && (
                    <p className="mt-1 text-sm text-red-600">{errors.currentPassword}</p>
                  )}
                </div>

                <div>
                  <label className="label">New Password</label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={passwordData.newPassword}
                      onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
                      className={`input-field pr-10 ${errors.newPassword ? 'border-red-300 focus:ring-red-500' : ''}`}
                      required
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4 text-gray-400" />
                      ) : (
                        <Eye className="h-4 w-4 text-gray-400" />
                      )}
                    </button>
                  </div>
                  {errors.newPassword && (
                    <p className="mt-1 text-sm text-red-600">{errors.newPassword}</p>
                  )}
                </div>

                <div>
                  <label className="label">Confirm New Password</label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
                    className={`input-field ${errors.confirmPassword ? 'border-red-300 focus:ring-red-500' : ''}`}
                    required
                  />
                  {errors.confirmPassword && (
                    <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
                  )}
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordForm(false)
                      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
                      setErrors({})
                    }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Change Password
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Profile

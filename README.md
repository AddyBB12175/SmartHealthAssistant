# Smart Personal Health Assistant

An AI-powered personal health assistant that monitors your daily activity and diet across all devices including smartphones and iPhones. Built with modern web technologies and designed to be responsive and accessible.

## Features

### 🏃‍♂️ Activity Tracking
- Log various types of activities (walking, running, cycling, swimming, gym, yoga, etc.)
- Track duration, intensity, calories burned, distance, and steps
- View activity history and statistics
- Weekly and daily activity summaries

### 🍎 Diet & Nutrition
- Log meals with detailed food items
- Track calories, protein, carbs, fat, fiber, and other nutrients
- Support for custom food items and barcode scanning
- Daily and weekly nutrition summaries
- Nutrition recommendations based on your profile

### 💓 Health Monitoring
- Record health metrics (weight, blood pressure, heart rate, mood, energy, stress)
- Sleep tracking with quality assessment
- Set and track health goals
- Health insights and recommendations

### 📊 Analytics & Insights
- Interactive charts and graphs
- Progress tracking and trends
- Personalized recommendations
- Health dashboard with key metrics

### 📱 Cross-Platform Support
- Responsive web design for all screen sizes
- Progressive Web App (PWA) support
- Works on desktop, tablet, and mobile devices
- Offline functionality

### 🔐 User Management
- Secure user authentication
- Profile management with health information
- Customizable preferences and settings
- Data privacy controls

## Technology Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Helmet** for security
- **CORS** for cross-origin requests
- **Rate limiting** for API protection

### Frontend
- **React 18** with modern hooks
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Chart.js** for data visualization
- **Lucide React** for icons
- **Axios** for API calls
- **Vite** for build tooling

### PWA Features
- **Service Worker** for offline functionality
- **Web App Manifest** for app-like experience
- **Responsive design** for all devices
- **Push notifications** support

## Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Backend Setup

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the server directory:
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000

# Database
MONGODB_URI=mongodb://localhost:27017/health-assistant

# JWT
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d

# External APIs (optional)
NUTRITION_API_KEY=your-nutrition-api-key
WEATHER_API_KEY=your-weather-api-key
```

4. Start the server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to the client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

### Full Stack Setup

From the root directory, you can install all dependencies and start both servers:

```bash
# Install all dependencies
npm run install-all

# Start both backend and frontend
npm run dev
```

## Usage

### Getting Started

1. **Register**: Create a new account with your personal information
2. **Profile Setup**: Complete your health profile with age, height, weight, activity level, and goals
3. **Start Tracking**: Begin logging your activities, meals, and health metrics
4. **Monitor Progress**: View your dashboard and insights to track your health journey

### Key Features

#### Activity Tracking
- Click "Add Activity" to log workouts, walks, or any physical activity
- Include details like duration, intensity, calories burned, and notes
- View your activity history and weekly summaries

#### Diet Monitoring
- Log meals by adding food items with quantities and nutritional information
- Track your daily calorie intake and macronutrient distribution
- Get personalized nutrition recommendations

#### Health Metrics
- Record weight, blood pressure, heart rate, mood, and other health indicators
- Track sleep patterns and quality
- Set and monitor health goals

#### Dashboard
- View comprehensive health overview with charts and statistics
- Monitor progress toward your goals
- Get AI-powered insights and recommendations

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/password` - Change password

### Activities
- `GET /api/activities` - Get user activities
- `POST /api/activities` - Create new activity
- `PUT /api/activities/:id` - Update activity
- `DELETE /api/activities/:id` - Delete activity
- `GET /api/activities/summary/daily/:date` - Daily summary
- `GET /api/activities/summary/weekly/:startDate` - Weekly summary

### Diet
- `GET /api/diet/meals` - Get user meals
- `POST /api/diet/meals` - Create new meal
- `PUT /api/diet/meals/:id` - Update meal
- `DELETE /api/diet/meals/:id` - Delete meal
- `GET /api/diet/nutrition/daily/:date` - Daily nutrition
- `GET /api/diet/nutrition/weekly/:startDate` - Weekly nutrition

### Health
- `GET /api/health/metrics` - Get health metrics
- `POST /api/health/metrics` - Create health metric
- `GET /api/health/sleep` - Get sleep records
- `POST /api/health/sleep` - Create sleep record
- `GET /api/health/goals` - Get health goals
- `POST /api/health/goals` - Create health goal
- `GET /api/health/dashboard` - Get dashboard data
- `GET /api/health/insights` - Get health insights

## Deployment

### Backend Deployment

1. Set up a MongoDB database (MongoDB Atlas recommended)
2. Configure environment variables for production
3. Deploy to platforms like Heroku, Railway, or DigitalOcean

### Frontend Deployment

1. Build the production version:
```bash
cd client
npm run build
```

2. Deploy the `dist` folder to platforms like Vercel, Netlify, or GitHub Pages

### Environment Variables

Make sure to set the following environment variables in production:

```env
NODE_ENV=production
PORT=5000
CLIENT_URL=https://your-frontend-domain.com
MONGODB_URI=your-mongodb-connection-string
JWT_SECRET=your-secure-jwt-secret
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Security

- Passwords are hashed using bcryptjs
- JWT tokens are used for authentication
- API endpoints are protected with middleware
- Rate limiting prevents abuse
- CORS is configured for security
- Helmet provides additional security headers

## Privacy

- User data is stored securely in MongoDB
- No personal information is shared with third parties
- Users can control their privacy settings
- Data can be exported or deleted upon request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support, email support@healthassistant.com or create an issue in the GitHub repository.

## Roadmap

- [ ] Mobile app (React Native)
- [ ] Integration with fitness trackers (Fitbit, Apple Health)
- [ ] AI-powered meal recommendations
- [ ] Social features and challenges
- [ ] Advanced analytics and reporting
- [ ] Integration with healthcare providers
- [ ] Voice commands and accessibility features

---

Built with ❤️ for better health and wellness.

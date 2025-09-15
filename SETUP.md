# Smart Health Assistant - Setup Guide

## Quick Start

### Prerequisites
- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** - [Download here](https://www.mongodb.com/try/download/community) or use MongoDB Atlas
- **Git** - [Download here](https://git-scm.com/downloads)

### Automated Setup (Recommended)

#### Windows Users
```bash
# Simply run the batch file
start.bat
```

#### Mac/Linux Users
```bash
# Make the script executable and run it
chmod +x start.sh
./start.sh
```

The automated setup will:
- ✅ Install all dependencies
- ✅ Create environment files with default values
- ✅ Start both frontend and backend servers
- ✅ Open the application in your browser

### Manual Setup

If you prefer to set up manually:

#### 1. Install Dependencies
```bash
# Install root dependencies
npm install

# Install server dependencies
cd server && npm install && cd ..

# Install client dependencies
cd client && npm install && cd ..
```

#### 2. Configure Environment Variables

**Server Configuration** (`server/.env`):
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000

# Database
MONGODB_URI=mongodb://localhost:27017/health-assistant

# JWT (IMPORTANT: Change this in production!)
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRE=7d

# Optional: External APIs
NUTRITION_API_KEY=your-nutrition-api-key
WEATHER_API_KEY=your-weather-api-key
```

**Client Configuration** (`client/.env`):
```env
VITE_API_URL=http://localhost:5000
```

#### 3. Start the Application
```bash
# Start both servers
npm run dev

# Or start them separately:
# Terminal 1 (Backend):
npm run server

# Terminal 2 (Frontend):
npm run client
```

## Application URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Status**: http://localhost:5000/api/status

## Database Setup

### Option 1: Local MongoDB
1. Install MongoDB Community Edition
2. Start MongoDB service
3. The app will automatically create the database

### Option 2: MongoDB Atlas (Cloud)
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get your connection string
4. Update `MONGODB_URI` in your `.env` file

## Features Overview

### 🏃‍♂️ Activity Tracking
- Log workouts and exercises
- Track duration, calories, distance, steps
- View activity history and statistics

### 🍎 Diet & Nutrition
- Log meals and food items
- Track calories and macronutrients
- Get nutrition recommendations

### 💓 Health Monitoring
- Record health metrics (weight, blood pressure, mood)
- Track sleep patterns
- Set and monitor health goals

### 📊 Dashboard & Analytics
- Comprehensive health overview
- Progress tracking with charts
- AI-powered insights and recommendations

### 👤 User Management
- Secure authentication
- Profile management
- Customizable preferences

## Development

### Project Structure
```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   └── ...
│   └── ...
├── server/                 # Node.js backend
│   ├── config/             # Configuration files
│   ├── middleware/         # Express middleware
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   └── ...
└── ...
```

### Available Scripts

**Root Level:**
- `npm run dev` - Start both frontend and backend
- `npm run server` - Start backend only
- `npm run client` - Start frontend only
- `npm run build` - Build frontend for production
- `npm run install-all` - Install all dependencies

**Frontend (client/):**
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

**Backend (server/):**
- `npm run dev` - Start with nodemon (auto-restart)
- `npm start` - Start production server

## Troubleshooting

### Common Issues

**Port Already in Use:**
```bash
# Kill processes on ports 3000 and 5000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:3000 | xargs kill -9
lsof -ti:5000 | xargs kill -9
```

**MongoDB Connection Issues:**
- Ensure MongoDB is running
- Check your connection string
- Verify network connectivity for Atlas

**Build Issues:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules client/node_modules server/node_modules
npm run install-all
```

### Environment Variables Not Working?
- Ensure `.env` files are in the correct locations
- Restart the development servers after changing env vars
- Check that variable names start with `VITE_` for client-side vars

## Production Deployment

### Backend Deployment
1. Set environment variables for production
2. Use PM2 or similar process manager
3. Set up reverse proxy (nginx)
4. Enable HTTPS

### Frontend Deployment
1. Build the production version: `npm run build`
2. Deploy the `dist` folder to your hosting service
3. Configure environment variables for production

### Recommended Hosting Services
- **Frontend**: Vercel, Netlify, GitHub Pages
- **Backend**: Railway, Render, DigitalOcean, AWS
- **Database**: MongoDB Atlas

## Support

If you encounter any issues:
1. Check this setup guide
2. Review the main README.md
3. Check the troubleshooting section
4. Create an issue in the repository

## Security Notes

⚠️ **Important Security Reminders:**
- Change the default JWT_SECRET in production
- Use HTTPS in production
- Keep dependencies updated
- Never commit `.env` files to version control
- Use strong passwords for database connections

---

🎉 **Congratulations!** Your Smart Health Assistant is now ready to use!

Visit http://localhost:3000 to start your health journey!


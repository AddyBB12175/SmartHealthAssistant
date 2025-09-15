@echo off
echo 🚀 Starting Smart Health Assistant...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo 📦 Installing root dependencies...
    npm install
)

if not exist "server\node_modules" (
    echo 📦 Installing server dependencies...
    cd server
    npm install
    cd ..
)

if not exist "client\node_modules" (
    echo 📦 Installing client dependencies...
    cd client
    npm install
    cd ..
)

REM Create .env file if it doesn't exist
if not exist "server\.env" (
    echo ⚙️ Creating server .env file...
    (
        echo NODE_ENV=development
        echo PORT=5000
        echo CLIENT_URL=http://localhost:3000
        echo.
        echo # Database
        echo MONGODB_URI=mongodb://localhost:27017/health-assistant
        echo.
        echo # JWT
        echo JWT_SECRET=your-super-secret-jwt-key-%RANDOM%
        echo JWT_EXPIRE=7d
        echo.
        echo # External APIs ^(optional^)
        echo NUTRITION_API_KEY=your-nutrition-api-key
        echo WEATHER_API_KEY=your-weather-api-key
    ) > server\.env
    echo ✅ Created server/.env file with default values
)

echo 🎉 Setup complete! Starting the application...
echo 📱 Frontend will be available at: http://localhost:3000
echo 🔧 Backend API will be available at: http://localhost:5000
echo.
echo Press Ctrl+C to stop the application

REM Start the application
npm run dev

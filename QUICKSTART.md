# 🚀 Quick Start Guide

## First Time Setup

### 1. Backend Setup

#### Option A: Using H2 Database (Easiest)
```bash
# No database setup needed! H2 is embedded
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

#### Option B: Using PostgreSQL
```bash
# Create database
psql -U postgres
CREATE DATABASE financedb;
\q

# Update application.yml with your credentials
# Then run:
mvn spring-boot:run
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 3. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080
- **H2 Console** (dev mode): http://localhost:8080/h2-console

## Quick Run (Windows)

Simply double-click `start-dev.bat` to start both servers!

## Default Credentials

After registration, you can create your account. There are no default credentials.

## Test the API

### 1. Register a User
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123",
    "firstName": "Test",
    "lastName": "User",
    "monthlyIncome": 5000
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "password123"
  }'
```

Save the token from response!

### 3. Create an Expense
```bash
curl -X POST http://localhost:8080/api/expenses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "userId": 1,
    "categoryId": 1,
    "amount": 50.00,
    "description": "Lunch",
    "date": "2024-12-11",
    "paymentMethod": "CREDIT_CARD"
  }'
```

## Common Issues

### Backend won't start
- Check if port 8080 is available
- Verify Java 17+ is installed: `java -version`
- Check PostgreSQL is running (if not using H2)

### Frontend won't start
- Delete `node_modules` and run `npm install` again
- Check if port 3000 is available
- Verify Node.js 18+ is installed: `node -v`

### Can't login
- Make sure backend is running
- Check browser console for errors
- Verify API URL in `frontend/src/services/api.js`

## Email Configuration (Optional)

To enable bill reminders:

1. Generate Gmail App Password:
   - Go to Google Account settings
   - Enable 2-Factor Authentication
   - Generate App Password

2. Update `application.yml`:
```yaml
spring:
  mail:
    username: your-email@gmail.com
    password: your-app-password
```

## Next Steps

1. ✅ Create your account
2. ✅ Add some expenses
3. ✅ Set up budgets
4. ✅ View analytics
5. ✅ Generate reports
6. ✅ Check AI predictions

Enjoy! 🎉

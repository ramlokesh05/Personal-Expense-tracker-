# 💰 Personal Finance & Expense Intelligence System

A comprehensive full-stack financial management platform with AI-powered spending predictions, automated bill reminders, and advanced analytics.

## 🌟 Features

### Core Functionality
- ✅ **Expense Tracking** - Record and categorize expenses with detailed information
- ✅ **Budget Management** - Set budgets by category and track spending
- ✅ **Savings Goals** - Create and monitor financial goals
- ✅ **Bill Reminders** - Automated email reminders for upcoming bills
- ✅ **Analytics Dashboard** - Visualize spending patterns with interactive charts

### Advanced Features
- 🤖 **AI Spending Predictions** - Machine learning-based expense forecasting
- 📧 **Email Notifications** - Scheduled reminders and budget alerts
- 📊 **Monthly Analytics** - Detailed financial insights and trends
- 📄 **PDF Reports** - Professional expense reports with charts
- 📈 **Excel Export** - Detailed spreadsheets with multiple sheets
- 👥 **Multi-User Support** - Separate accounts with JWT authentication
- ⏰ **Cron Job Scheduler** - Automated background tasks

## 🏗️ Architecture

### Backend (Spring Boot)
- **Framework**: Spring Boot 3.2.0
- **Database**: PostgreSQL (Production) / H2 (Development)
- **Security**: JWT-based authentication with Spring Security
- **Email**: Spring Mail with Gmail SMTP
- **Reporting**: iText PDF & Apache POI (Excel)
- **AI/ML**: Weka for spending predictions

### Frontend (React + Vite)
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS
- **Charts**: Chart.js with react-chartjs-2
- **Animation**: Framer Motion
- **State Management**: Zustand
- **Routing**: React Router v6
- **HTTP Client**: Axios

## 🚀 Getting Started

### Prerequisites
- Java 17 or higher
- Node.js 18+ and npm
- PostgreSQL 14+ (or use H2 for development)
- Maven 3.8+

### Backend Setup

1. **Clone the repository**
```bash
cd "c:\Users\ABC\Documents\Devops Project"
```

2. **Configure Database** (Optional - uses H2 by default)

Edit `src/main/resources/application.yml`:
```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/financedb
    username: your_username
    password: your_password
```

3. **Configure Email** (Optional)

Set environment variables or update `application.yml`:
```yaml
spring:
  mail:
    username: your-email@gmail.com
    password: your-app-password
```

4. **Run the backend**
```bash
# Using Maven
mvn clean install
mvn spring-boot:run

# Or with development profile
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

The backend will start on `http://localhost:8080`

### Frontend Setup

1. **Navigate to frontend directory**
```bash
cd frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Run the development server**
```bash
npm run dev
```

The frontend will start on `http://localhost:3000`

4. **Build for production**
```bash
npm run build
```

## 📋 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "monthlyIncome": 5000
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "johndoe",
  "password": "password123"
}
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "userId": 1,
  "username": "johndoe",
  "email": "john@example.com"
}
```

### Expense Endpoints

#### Create Expense
```http
POST /api/expenses
Authorization: Bearer {token}
Content-Type: application/json

{
  "userId": 1,
  "categoryId": 1,
  "amount": 50.00,
  "description": "Groceries",
  "date": "2024-12-11",
  "paymentMethod": "CREDIT_CARD",
  "merchant": "Walmart"
}
```

#### Get User Expenses
```http
GET /api/expenses/user/{userId}
Authorization: Bearer {token}
```

#### Get Expenses by Date Range
```http
GET /api/expenses/user/{userId}/range?startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer {token}
```

### Analytics Endpoints

#### Get Monthly Analytics
```http
GET /api/analytics/monthly/{userId}?year=2024&month=12
Authorization: Bearer {token}
```

Response includes:
- Total expenses, income, savings
- Expenses by category
- Daily expense breakdown
- Budget utilization
- Top spending category

#### Get Yearly Analytics
```http
GET /api/analytics/yearly/{userId}?year=2024
Authorization: Bearer {token}
```

### Prediction Endpoint

#### Get AI Spending Prediction
```http
GET /api/predictions/spending/{userId}
Authorization: Bearer {token}
```

Response:
```json
{
  "predictedMonthlyExpense": 1250.50,
  "predictedCategoryExpenses": {
    "Food": 400.00,
    "Transport": 200.00,
    "Entertainment": 150.00
  },
  "confidenceScore": 85.5,
  "recommendation": "Based on your spending patterns...",
  "insights": {
    "topSpendingCategory": "Food",
    "trend": "Spending is stable"
  }
}
```

### Report Endpoints

#### Download PDF Report
```http
GET /api/reports/pdf/{userId}?year=2024&month=12
Authorization: Bearer {token}
```

#### Download Excel Report
```http
GET /api/reports/excel/{userId}?year=2024&month=12
Authorization: Bearer {token}
```

## 🗄️ Database Schema

### Users Table
- id (PRIMARY KEY)
- username (UNIQUE)
- email (UNIQUE)
- password (ENCRYPTED)
- firstName, lastName
- monthlyIncome
- role (USER/ADMIN)
- enabled, emailNotifications
- createdAt, updatedAt

### Expenses Table
- id (PRIMARY KEY)
- userId (FOREIGN KEY)
- categoryId (FOREIGN KEY)
- amount
- description
- date
- paymentMethod
- merchant, notes
- isRecurring, recurrenceFrequency
- tags, receiptUrl
- createdAt, updatedAt

### Budgets Table
- id (PRIMARY KEY)
- userId (FOREIGN KEY)
- categoryId (FOREIGN KEY)
- amount, spent
- period (DAILY/WEEKLY/MONTHLY/etc.)
- startDate, endDate
- alertEnabled, alertThreshold
- isActive
- createdAt, updatedAt

### Categories Table
- id (PRIMARY KEY)
- name, description
- type (EXPENSE/INCOME/SAVINGS)
- icon, color
- isDefault
- createdAt

### Savings Table
- id (PRIMARY KEY)
- userId (FOREIGN KEY)
- goalName, description
- targetAmount, currentAmount
- startDate, targetDate
- status (IN_PROGRESS/COMPLETED/etc.)
- autoContribute, monthlyContribution
- icon, color
- createdAt, updatedAt

### Bill Reminders Table
- id (PRIMARY KEY)
- userId (FOREIGN KEY)
- billName, description
- amount
- dueDate
- frequency (ONE_TIME/WEEKLY/MONTHLY/etc.)
- isPaid, paidDate
- emailReminder, reminderDaysBefore
- isActive
- category, vendor
- createdAt, updatedAt, lastReminderSent

## ⚙️ Configuration

### Environment Variables

```bash
# Database
DB_URL=jdbc:postgresql://localhost:5432/financedb
DB_USERNAME=postgres
DB_PASSWORD=postgres

# JWT
JWT_SECRET=YourSuperSecretKey256BitsLong

# Email
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password

# Server
SERVER_PORT=8080
```

### Email Setup (Gmail)

1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password: https://myaccount.google.com/apppasswords
3. Use the generated password in `MAIL_PASSWORD`

## 🎨 UI/UX Features

- **Modern Design** - Clean, gradient-based interface with glassmorphism
- **Responsive** - Mobile-first design, works on all devices
- **Animations** - Smooth transitions and micro-interactions
- **Dark Mode Ready** - Easy to implement dark theme
- **Interactive Charts** - Real-time data visualization
- **Toast Notifications** - User-friendly feedback system
- **Loading States** - Proper loading indicators
- **Error Handling** - Graceful error messages

## 🔐 Security Features

- JWT-based authentication
- Password encryption with BCrypt
- CORS protection
- SQL injection prevention (JPA)
- XSS protection
- CSRF protection
- Role-based access control

## 📱 Mobile Responsive

The application is fully responsive and works seamlessly on:
- Desktop (1920px+)
- Laptop (1366px - 1920px)
- Tablet (768px - 1366px)
- Mobile (320px - 768px)

## 🧪 Testing

### Backend Tests
```bash
mvn test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 📦 Deployment

### Backend Deployment

#### JAR File
```bash
mvn clean package
java -jar target/expense-intelligence-1.0.0.jar
```

#### Docker
```bash
# Build image
docker build -t finance-backend .

# Run container
docker run -p 8080:8080 finance-backend
```

### Frontend Deployment

#### Build
```bash
cd frontend
npm run build
```

The build files will be in `frontend/dist/`

#### Deploy to Netlify/Vercel
1. Connect your repository
2. Set build command: `npm run build`
3. Set publish directory: `dist`

## 🛠️ Technologies Used

### Backend
- Spring Boot 3.2.0
- Spring Security
- Spring Data JPA
- Spring Mail
- PostgreSQL / H2
- JWT (jjwt)
- iText PDF 7
- Apache POI 5
- Weka 3.8 (ML)
- Lombok
- Maven

### Frontend
- React 18
- Vite 5
- Tailwind CSS 3
- Chart.js 4
- Framer Motion
- Axios
- Zustand
- React Router v6
- date-fns
- Lucide React (Icons)

## 🎯 Roadmap

- [ ] Mobile app (React Native)
- [ ] Real-time notifications (WebSocket)
- [ ] Bank account integration
- [ ] Investment tracking
- [ ] Cryptocurrency portfolio
- [ ] Receipt scanning (OCR)
- [ ] Voice commands
- [ ] Multi-currency support
- [ ] Family accounts
- [ ] Advanced ML models

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

Created with ❤️ by GitHub Copilot

## 📞 Support

For support, email support@financeapp.com or create an issue in the repository.

---

**Happy Budgeting! 💰📊**

# API Endpoints Reference

## Base URL
```
http://localhost:8080/api
```

## Authentication

### Register
**POST** `/auth/register`

**Request Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "monthlyIncome": 5000
}
```

**Response:** 
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "userId": 1,
  "username": "johndoe",
  "email": "john@example.com",
  "message": "User registered successfully"
}
```

### Login
**POST** `/auth/login`

**Request Body:**
```json
{
  "username": "johndoe",
  "password": "password123"
}
```

**Response:** Same as register

---

## Expenses

### Create Expense
**POST** `/expenses`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "userId": 1,
  "categoryId": 1,
  "amount": 50.00,
  "description": "Groceries",
  "date": "2024-12-11",
  "paymentMethod": "CREDIT_CARD",
  "merchant": "Walmart",
  "notes": "Weekly shopping"
}
```

### Get All User Expenses
**GET** `/expenses/user/{userId}`

**Headers:** `Authorization: Bearer {token}`

### Get Expenses by Date Range
**GET** `/expenses/user/{userId}/range`

**Query Parameters:**
- `startDate`: yyyy-MM-dd
- `endDate`: yyyy-MM-dd

### Update Expense
**PUT** `/expenses/{id}`

**Headers:** `Authorization: Bearer {token}`

**Request Body:** Same as create (partial updates allowed)

### Delete Expense
**DELETE** `/expenses/{id}`

**Headers:** `Authorization: Bearer {token}`

---

## Analytics

### Get Monthly Analytics
**GET** `/analytics/monthly/{userId}`

**Query Parameters:**
- `year`: 2024
- `month`: 12

**Response:**
```json
{
  "totalExpenses": 1250.50,
  "totalIncome": 5000.00,
  "totalSavings": 500.00,
  "netBalance": 3249.50,
  "expensesByCategory": {
    "Food & Dining": 400.00,
    "Transportation": 200.00
  },
  "dailyExpenses": {
    "2024-12-01": 50.00,
    "2024-12-02": 75.00
  },
  "averageDailyExpense": 41.68,
  "topSpendingCategory": "Food & Dining",
  "totalTransactions": 30,
  "budgetUtilization": 62.5,
  "budgetStatuses": {
    "Food & Dining": {
      "budgeted": 500.00,
      "spent": 400.00,
      "remaining": 100.00,
      "percentage": 80.0
    }
  }
}
```

### Get Yearly Analytics
**GET** `/analytics/yearly/{userId}`

**Query Parameters:**
- `year`: 2024

**Response:**
```json
{
  "year": 2024,
  "totalExpenses": 15000.00,
  "monthlyExpenses": {
    "01": 1200.00,
    "02": 1300.00,
    "03": 1250.00
  },
  "averageMonthlyExpense": 1250.00
}
```

---

## Predictions

### Get AI Spending Prediction
**GET** `/predictions/spending/{userId}`

**Headers:** `Authorization: Bearer {token}`

**Response:**
```json
{
  "predictedMonthlyExpense": 1250.50,
  "predictedCategoryExpenses": {
    "Food & Dining": 400.00,
    "Transportation": 200.00,
    "Entertainment": 150.00
  },
  "confidenceScore": 85.5,
  "recommendation": "Based on your spending patterns...",
  "insights": {
    "topSpendingCategory": "Food & Dining",
    "averageMonthlyExpense": "$1250.50",
    "totalCategories": "8",
    "trend": "Spending is stable"
  }
}
```

---

## Reports

### Download PDF Report
**GET** `/reports/pdf/{userId}`

**Query Parameters:**
- `year`: 2024
- `month`: 12

**Headers:** `Authorization: Bearer {token}`

**Response:** PDF file download

### Download Excel Report
**GET** `/reports/excel/{userId}`

**Query Parameters:**
- `year`: 2024
- `month`: 12

**Headers:** `Authorization: Bearer {token}`

**Response:** Excel file download

---

## Payment Methods
- `CASH`
- `CREDIT_CARD`
- `DEBIT_CARD`
- `BANK_TRANSFER`
- `DIGITAL_WALLET`
- `UPI`
- `OTHER`

## Budget Periods
- `DAILY`
- `WEEKLY`
- `MONTHLY`
- `QUARTERLY`
- `YEARLY`

## Error Responses

### 400 Bad Request
```json
{
  "message": "Validation error",
  "errors": ["Field 'amount' is required"]
}
```

### 401 Unauthorized
```json
{
  "message": "Invalid or expired token"
}
```

### 404 Not Found
```json
{
  "message": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "message": "Internal server error"
}
```

---

## Rate Limiting
Currently no rate limiting is implemented. Consider implementing in production.

## Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

Token expires after 24 hours (configurable in `application.yml`).

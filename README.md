# Finance Dashboard Backend

A comprehensive backend system for managing financial records with role-based access control, featuring user authentication, financial data management, and dashboard analytics.

## 🎯 Overview

This backend application provides a complete solution for a finance dashboard system where different users interact with financial records based on their assigned roles. The system enforces strict access control, validates all inputs, and provides aggregated analytics through summary endpoints.

### Key Features

✅ **User & Role Management** - Three-tier role system (Viewer, Analyst, Admin) with fine-grained permissions  
✅ **Financial Records Management** - Full CRUD operations with business logic validation  
✅ **Dashboard Analytics** - Comprehensive summary endpoints with categorized breakdowns  
✅ **Access Control** - Role-based middleware protecting sensitive operations  
✅ **Data Validation** - Input validation on all endpoints with clear error messages  
✅ **Soft Delete** - Non-destructive record removal with data recovery capability  
✅ **Pagination & Filtering** - Advanced querying with date ranges, categories, and types  
✅ **Token Authentication** - JWT-based authentication with expiration  
✅ **Error Handling** - Consistent API error responses with HTTP status codes  

---

## 🏗️ Architecture

### Project Structure

```
finance-database/
├── src/
│   ├── config/
│   │   └── db.js                    # Database configuration (PostgreSQL/SQLite)
│   ├── controllers/
│   │   ├── authController.js        # Authentication logic
│   │   ├── recordController.js      # Financial records CRUD & summaries
│   │   └── userController.js        # User management (admin)
│   ├── middleware/
│   │   ├── auth.js                  # JWT authentication
│   │   └── role.js                  # Role-based access control
│   ├── models/
│   │   ├── User.js                  # User model with roles
│   │   └── Record.js                # Financial record model
│   ├── routes/
│   │   ├── authRoutes.js            # Auth endpoints
│   │   ├── userRoutes.js            # User management endpoints
│   │   └── recordRoutes.js          # Record endpoints
│   └── utils/
│       ├── validation.js            # Input validation utilities
│       └── errors.js                # Error handling & formatting
├── .env                             # Environment variables (local)
├── .env.example                     # Environment template
├── server.js                        # Express app setup & routes
├── package.json                     # Dependencies
└── README.md                        # This file
```

### Data Model

#### User Model
```javascript
{
  id: Integer (primary key),
  name: String (required),
  email: String (unique, required),
  password: String (hashed, required),
  role: Enum('viewer', 'analyst', 'admin'),
  isActive: Boolean (default: true),
  deletedAt: Date (null for active users),
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

#### Record Model
```javascript
{
  id: Integer (primary key),
  amount: Decimal (positive, required),
  type: Enum('income', 'expense'),
  category: String (required),
  date: Date (defaults to current),
  note: Text (optional),
  createdBy: Integer (references User.id),
  deletedAt: Date (null for active records),
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

### Role-Based Access Control

**Viewer**
- View their own records
- View their own dashboard summary
- Cannot create, modify, or delete records

**Analyst**
- View all records in the system
- Create records
- Update their own records (or any if admin)
- Delete their own records (or any if admin)
- View comprehensive analytics

**Admin**
- Full access to all operations
- User management (create, read, update, delete)
- Manage user roles and status
- View all records and summaries
- Change any user's password

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- PostgreSQL (optional, defaults to SQLite for development)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd finance-database
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```

4. **Update .env file**
   
   For local SQLite development (already configured):
   ```env
   PORT=5000
   DATABASE_URL=sqlite::memory:
   JWT_SECRET=dev_secret_key_for_testing
   NODE_ENV=development
   ```

   For PostgreSQL:
   ```env
   PORT=5000
   DATABASE_URL=postgres://username:password@localhost:5432/finance_db
   JWT_SECRET=your_production_secret_key
   NODE_ENV=production
   ```

5. **Start the server**
   ```bash
   # Development mode with auto-reload
   npm run dev

   # Production mode
   npm start
   ```

   Server will run on `http://localhost:5000`

6. **Verify setup**
   ```bash
   curl http://localhost:5000/api/health
   ```

---

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Response Format

All endpoints return consistent JSON responses:

**Success Response:**
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* response data */ },
  "timestamp": "2024-04-03T10:30:00.000Z"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "statusCode": 400,
    "message": "Error description",
    "timestamp": "2024-04-03T10:30:00.000Z"
  }
}
```

### Authentication

Most endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

---

### Auth Endpoints

#### 1. Register a New User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "viewer"
  }
}
```

**Validation Rules:**
- Name: Non-empty string
- Email: Valid email format, must be unique
- Password: Minimum 6 characters

---

#### 2. Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "viewer"
    }
  }
}
```

**Token Expiration:** 24 hours

---

#### 3. Get Current User
```http
GET /auth/me
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "viewer",
    "isActive": true
  }
}
```

---

### User Management Endpoints (Admin Only)

#### 1. Get All Users
```http
GET /users?page=1&limit=10&isActive=true
Authorization: Bearer <admin_token>
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Records per page (default: 10, max: 100)
- `isActive`: Filter by active status (optional)

**Response (200):**
```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "viewer",
      "isActive": true
    }
  ],
  "pagination": {
    "total": 10,
    "page": 1,
    "limit": 10,
    "pages": 1
  }
}
```

---

#### 2. Create User (Admin)
```http
POST /users
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "securepass123",
  "role": "analyst"
}
```

**Valid Roles:** `viewer`, `analyst`, `admin`

**Response (201):**
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "id": 2,
    "name": "Jane Smith",
    "email": "jane@example.com",
    "role": "analyst",
    "isActive": true
  }
}
```

---

#### 3. Update User (Admin)
```http
PUT /users/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Jane Smith Updated",
  "role": "admin",
  "isActive": false
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "User updated successfully",
  "data": {
    "id": 2,
    "name": "Jane Smith Updated",
    "email": "jane@example.com",
    "role": "admin",
    "isActive": false
  }
}
```

---

#### 4. Delete User (Admin - Soft Delete)
```http
DELETE /users/:id
Authorization: Bearer <admin_token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

---

#### 5. Change Password
```http
PUT /users/:id/password
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentPassword": "oldpassword123",
  "newPassword": "newpassword123"
}
```

**Note:** Users can change their own password; admins can change any user's password.

**Response (200):**
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

---

### Record Management Endpoints

#### 1. Create Financial Record (Analyst/Admin)
```http
POST /records
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 1500.50,
  "type": "income",
  "category": "Salary",
  "date": "2024-04-03",
  "note": "Monthly salary payment"
}
```

**Required Fields:**
- `amount`: Positive number
- `type`: "income" or "expense"
- `category`: String

**Optional Fields:**
- `date`: ISO date (defaults to current date)
- `note`: Description text

**Response (201):**
```json
{
  "success": true,
  "message": "Record created successfully",
  "data": {
    "id": 1,
    "amount": "1500.50",
    "type": "income",
    "category": "Salary",
    "date": "2024-04-03T00:00:00.000Z",
    "note": "Monthly salary payment",
    "createdBy": 1,
    "creator": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
}
```

---

#### 2. Get All Records (with Filtering)
```http
GET /records?page=1&limit=20&type=expense&category=Food&startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer <token>
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Records per page (default: 20, max: 100)
- `type`: "income" or "expense" (optional)
- `category`: Category name (optional)
- `startDate`: ISO date format (optional)
- `endDate`: ISO date format (optional)
- `search`: Search in category (optional)

**Access Control:**
- Viewers: See only their own records
- Analysts/Admins: See all records

**Response (200):**
```json
{
  "success": true,
  "message": "Records retrieved successfully",
  "data": [
    {
      "id": 1,
      "amount": "50.00",
      "type": "expense",
      "category": "Food",
      "date": "2024-04-03T00:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 25,
    "page": 1,
    "limit": 20,
    "pages": 2
  }
}
```

---

#### 3. Get Specific Record
```http
GET /records/:id
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "amount": "1500.50",
    "type": "income",
    "category": "Salary",
    "date": "2024-04-03T00:00:00.000Z"
  }
}
```

---

#### 4. Update Record (Analyst/Admin)
```http
PUT /records/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 1600.00,
  "category": "Monthly Income"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Record updated successfully",
  "data": {
    "id": 1,
    "amount": "1600.00",
    "type": "income",
    "category": "Monthly Income"
  }
}
```

---

#### 5. Delete Record (Soft Delete)
```http
DELETE /records/:id
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Record deleted successfully"
}
```

---

#### 6. Get Dashboard Summary
```http
GET /records/summary/dashboard
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Dashboard summary retrieved successfully",
  "data": {
    "totalIncome": 15000.00,
    "totalExpense": 5200.50,
    "netBalance": 9799.50,
    "categoryBreakdown": [
      {
        "category": "Salary",
        "type": "income",
        "total": "15000.00",
        "count": 12
      },
      {
        "category": "Groceries",
        "type": "expense",
        "total": "2100.00",
        "count": 8
      }
    ],
    "recentTransactions": [
      {
        "id": 5,
        "amount": "150.00",
        "type": "expense",
        "category": "Entertainment",
        "date": "2024-04-03"
      }
    ],
    "monthlyTrends": [
      {
        "month": "2024-04-01",
        "type": "income",
        "total": "1500.00"
      }
    ]
  }
}
```

---

#### 7. Get Summary by Date Range
```http
GET /records/summary/range?startDate=2024-01-01&endDate=2024-04-03
Authorization: Bearer <token>
```

**Query Parameters:**
- `startDate`: ISO date (required)
- `endDate`: ISO date (required)

**Response (200):**
```json
{
  "success": true,
  "message": "Summary retrieved successfully",
  "data": {
    "period": {
      "startDate": "2024-01-01",
      "endDate": "2024-04-03"
    },
    "totalIncome": 15000.00,
    "totalExpense": 5200.50,
    "netBalance": 9799.50,
    "recordCount": 50,
    "categoryBreakdown": [...]
  }
}
```

---

## 🔒 Security Features

1. **Password Hashing** - bcryptjs with salt rounds
2. **JWT Authentication** - Secure token-based auth with expiration
3. **Role-Based Access Control** - Middleware enforcement
4. **Input Validation** - All inputs validated before processing
5. **Soft Deletion** - Data recovery capability
6. **Error Masking** - Sensitive info not exposed in errors
7. **HTTPS Ready** - Can be deployed with SSL/TLS
8. **CORS Ready** - Configurable for production

---

## ⚙️ Configuration

### Environment Variables

```env
# Server
PORT=5000
NODE_ENV=development

# Database
# SQLite (development)
DATABASE_URL=sqlite::memory:

# PostgreSQL (production)
# DATABASE_URL=postgres://user:password@host:5432/dbname

# JWT
JWT_SECRET=your_secret_key_change_in_production
```

### Database Selection

- **Development**: SQLite in-memory (no setup needed)
- **Production**: PostgreSQL (update DATABASE_URL)

---

## 🧪 Testing the API

### Using cURL

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'

# Get current user (replace TOKEN with actual token)
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer TOKEN"

# Create record
curl -X POST http://localhost:5000/api/records \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 1500,
    "type": "income",
    "category": "Salary"
  }'

# Get dashboard summary
curl -X GET http://localhost:5000/api/records/summary/dashboard \
  -H "Authorization: Bearer TOKEN"
```

### Using Postman

1. Import the API endpoints into Postman collection
2. Set up environment variables for base URL and token
3. Use the collection to test all endpoints

---

## 📊 Key Design Decisions

### 1. Role-Based Access Control
- **Three-tier system** ensures flexibility and security
- Viewers are isolated (see only their data)
- Analysts can create/modify their records
- Admins have full system control
- Access checks at both middleware and controller level

### 2. Soft Delete
- Records marked deleted but not removed
- Enables data recovery and audit trails
- Default queries exclude deleted items
- `deletedAt` field tracks deletion timestamp

### 3. Input Validation
- Dedicated validation utility module
- Centralized validation logic
- Clear error messages for developers/users
- Type checking and format validation

### 4. Error Handling
- Custom `ApiError` class for consistency
- Global error middleware catches all errors
- Standard error response format
- Appropriate HTTP status codes

### 5. Database Flexibility
- Supports both SQLite (dev) and PostgreSQL (prod)
- Single configuration file switches databases
- Sequelize ORM for database abstraction

### 6. Pagination
- Default limit of 20, max 100
- Prevents resource exhaustion
- Includes total count and page info

---

## 💡 Assumptions & Tradeoffs

### Assumptions Made

1. **Single-user records**: Each record is owned by one user
2. **Role immutability**: Roles are only changed by admins
3. **Date format**: ISO 8601 date format used throughout
4. **Amount as decimal**: Financial amounts use DECIMAL(12,2) for precision
5. **JWT lifetime**: Tokens expire after 24 hours
6. **Local development**: SQLite in-memory database is acceptable

### Tradeoffs

| Aspect | Choice | Reason |
|--------|--------|--------|
| Auth | JWT | Stateless, scalable, simple |
| DB | PostgreSQL/SQLite | Industry standard, reliable |
| ORM | Sequelize | Good docs, easy to use |
| Soft Delete | Manual flag | More control, simpler queries |
| Validation | Custom | Lightweight, specific to needs |

---

## 🔄 API Workflow Example

### Complete User Journey

```javascript
// 1. Register new user
POST /auth/register
→ Create account with viewer role

// 2. Login
POST /auth/login
→ Receive JWT token

// 3. View own data
GET /records/ (authenticated user)
→ See only own records

// 4. Admin creates analyst user
POST /users (admin only)
→ Create new analyst user

// 5. Analyst creates record
POST /records (analyst role required)
→ Create financial transaction

// 6. Admin promotes viewer to analyst
PUT /users/:id (admin only)
→ User can now create records

// 7. Get summary
GET /records/summary/dashboard
→ View comprehensive analytics
```

---

## 📈 Performance Considerations

1. **Pagination**: All list endpoints paginated to avoid overload
2. **Indexing**: Recommend indexes on:
   - `users.email` (unique, frequently searched)
   - `records.createdBy` (foreign key filter)
   - `records.date` (range queries)
   - `records.type`, `records.category` (filtering)

3. **Query Optimization**: 
   - Use Sequelize `raw: true` for aggregations
   - Include only needed fields
   - Distinct counts for pagination accuracy

4. **Caching** (Future):
   - Cache user roles
   - Cache summary queries
   - Redis for session storage

---

## 🚢 Deployment

### Development
```bash
npm run dev
```

### Production
```bash
NODE_ENV=production npm start
```

### Docker (Optional)
```dockerfile
FROM node:18
WORKDIR /app
COPY package.json .
RUN npm install
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

---

## 📝 Error Codes

| Code | Meaning | Common Cause |
|------|---------|--------------|
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate email, etc. |
| 500 | Internal Error | Server-side error |

---

## 🤝 Contributing

When extending this API:

1. **Follow validation pattern**: All inputs validated before use
2. **Use ApiError**: Throw errors with appropriate status codes
3. **Document endpoints**: Comment complex logic
4. **Maintain structure**: Keep controllers thin, business logic separate
5. **Test access control**: Verify role-based restrictions

---

## 📄 License

ISC - See package.json

---

## ✨ Summary

This backend demonstrates:

✅ **Solid Architecture** - Clear separation of concerns  
✅ **Business Logic** - Proper access control and validation  
✅ **Data Integrity** - Consistent error handling and validation  
✅ **Scalability** - Pagination, role-based access, soft deletes  
✅ **Code Quality** - Readable, maintainable, well-structured  
✅ **Professional Standards** - Proper error messages, consistent responses  
✅ **Production Ready** - Error handling, validation, security basics  

This project demonstrates the ability to design and implement a complete backend system that thoughtfully handles access control, data validation, and business logic while maintaining clean, maintainable code.

---

**Built with ❤️ for the finance dashboard system**

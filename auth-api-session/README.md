# 🔐 Auth API Session

RESTful Authentication API đơn giản được xây dựng với **Node.js**, **Express**, **MongoDB**, **Mongoose** và **Session-based Authentication** với Cookie support.

## 📋 Tổng quan

Đây là một API authentication đơn giản hỗ trợ:
- ✅ Đăng ký người dùng mới (username + password)
- ✅ Đăng nhập/Đăng xuất với Session
- ✅ Xem thông tin profile cơ bản
- ✅ Cookie management tự động
- ✅ Bảo mật với bcrypt password hashing
- ✅ Session persistence với MongoDB

## 🏗️ Kiến trúc dự án

```
auth-api-session/
├── models/
│   └── User.js                 # User schema đơn giản (username, password, role)
├── routes/
│   └── auth.js                 # Authentication routes
├── .env                        # Environment variables
├── .gitignore                  # Git ignore rules
├── app.js                      # Main application file
├── package.json                # Dependencies
├── seed.js                     # Database seeding
└── README.md                   # Documentation
```

## 🛠️ Công nghệ sử dụng

- **Backend**: Node.js + Express.js
- **Database**: MongoDB + Mongoose ODM
- **Authentication**: Session-based với express-session
- **Storage**: connect-mongo (session store)
- **Security**: bcryptjs (password hashing)
- **Cookie**: cookie-parser

## 📦 Cài đặt

### 1. Clone dự án
```bash
cd d:\THLTHDV\Phan2\auth-api-session
```

### 2. Cài đặt dependencies
```bash
npm install
```

### 3. Cấu hình môi trường
Tạo file `.env` với nội dung:
```env
MONGO_URI=mongodb://localhost:27017/auth_session_db
SECRET_KEY=your-super-secret-session-key-here
PORT=5000
```

### 4. Khởi động MongoDB
Đảm bảo MongoDB đang chạy trên máy của bạn.

### 5. Tạo dữ liệu mẫu (tuỳ chọn)
```bash
npm run seed
```

### 6. Chạy ứng dụng
```bash
# Development mode
npm run dev

# Production mode  
npm start
```

## 📡 API Endpoints

Base URL: `http://localhost:5000`

### 🔓 Public Endpoints (không cần authentication)

#### Đăng ký người dùng mới
```http
POST /api/auth/register
Content-Type: application/json

{
    "username": "johndoe",
    "password": "password123"
}
```

**Response Success (201):**
```json
{
    "message": "User registered successfully"
}
```

**Response Error (400):**
```json
{
    "message": "User already exists with this username or email"
}
```

#### Đăng nhập
```http
POST /api/auth/login
Content-Type: application/json

{
    "username": "johndoe",
    "password": "password123"
}
```

**Response Success (200):**
```json
{
    "message": "Login successful"
}
```

**Cookies được set tự động:**
- `sid`: Session cookie với thông tin session
- `connect.sid`: Default session cookie

**Response Error (400):**
```json
{
    "message": "Invalid username or password"
}
```

### 🔒 Protected Endpoints (cần đăng nhập)

#### Xem thông tin cá nhân
```http
GET /api/auth/profile
```

**Response Success (200):**
```json
{
    "_id": "user_id_here",
    "username": "johndoe",
    "role": "user",
    "__v": 0
}
```

**Response Error (401):**
```json
{
    "message": "Not authenticated"
}
```

#### Đăng xuất
```http
POST /api/auth/logout
```

**Response Success (200):**
```json
{
    "message": "Logout successful"
}
```

## 🗄️ Database Schema

### User Model
```javascript
{
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 3,
        maxlength: 30
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    }
}
```

### Session Collection
Sessions được lưu trữ tự động trong MongoDB collection `sessions` thông qua `connect-mongo`.

## 🔐 Bảo mật

### Password Security
- **bcrypt hashing** với cost factor 10
- **Tự động hash** password khi save user
- **comparePassword method** để xác thực an toàn

### Cookie Security
- **httpOnly**: true cho session cookies
- **secure**: false trong development, true trong production
- **maxAge**: 1 giờ (1000 * 60 * 60 ms)

### Session Management  
- **Session store** trong MongoDB
- **Automatic cleanup** của expired sessions
- **Session destruction** khi logout với clearCookie

## 🧪 Testing với curl

### Đăng ký user mới
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "test123"
  }'
```

### Đăng nhập với cookie storage
```bash
curl -c cookies.txt -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "test123"
  }'
```

### Truy cập profile với cookies
```bash
curl -b cookies.txt http://localhost:5000/api/auth/profile
```

### Đăng xuất
```bash
curl -b cookies.txt -X POST http://localhost:5000/api/auth/logout
```

## 📊 Error Responses

### 400 - Bad Request
```json
{
    "message": "Error registering user",
    "error": "Username already exists"
}
```

### 401 - Unauthorized  
```json
{
    "message": "Not authenticated"
}
```

### 500 - Server Error
```json
{
    "message": "Error logging in",
    "error": "Database connection failed"  
}
```

## 🚀 App.js Configuration

```javascript
// Session configuration
app.use(session({
    secret: process.env.SECRET_KEY,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: MONGO_URI }),
    cookie: {
        httpOnly: true,
        secure: false, // Set to true if using HTTPS
        maxAge: 1000 * 60 * 60 // 1 hour 
    }
}));
```

## 📝 Package.json Scripts

```json
{
    "start": "node app.js",
    "dev": "nodemon app.js", 
    "seed": "node seed.js"
}
```

## 🔧 Dependencies

```json
{
    "express": "^4.18.2",
    "mongoose": "^7.5.0", 
    "bcryptjs": "^2.4.3",
    "express-session": "^1.17.3",
    "connect-mongo": "^5.0.0",
    "cookie-parser": "^1.4.6",
    "dotenv": "^16.3.1"
}
```

## ⚠️ Lưu ý

1. **Đăng ký**: Chỉ cần `username` và `password`
2. **Đăng nhập**: Sử dụng `username` và `password` 
3. **Session**: Tự động được quản lý bởi express-session
4. **Cookies**: Được set và clear tự động
5. **Password**: Được hash tự động với bcrypt

## 🤝 Contributing

1. Fork dự án
2. Tạo feature branch
3. Commit changes
4. Push to branch  
5. Tạo Pull Request

---

⭐ **API Authentication đơn giản và hiệu quả!** ⭐
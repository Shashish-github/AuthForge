# 🔐 AuthForge - Enterprise RBAC System

![AuthForge Logo](https://img.shields.io/badge/AuthForge-Enterprise%20RBAC-blue?style=for-the-badge&logo=shield&logoColor=white)

[![Node.js](https://img.shields.io/badge/Node.js-18+-green?style=flat-square&logo=node.js)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18+-blue?style=flat-square&logo=react)](https://reactjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-6+-green?style=flat-square&logo=mongodb)](https://www.mongodb.com/)
[![Express.js](https://img.shields.io/badge/Express.js-4+-black?style=flat-square&logo=express)](https://expressjs.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)](CONTRIBUTING.md)

**AuthForge** is a comprehensive **Role-Based Access Control (RBAC)** application built with the MERN stack (MongoDB, Express.js, React, Node.js). This production-ready application demonstrates fine-grained permissions management, security best practices, and modern web development patterns.

## 🚀 Live Demo

- **Frontend**: [https://authforge-demo.vercel.app](https://authforge-demo.vercel.app) *(Coming Soon)*
- **API Documentation**: [https://authforge-api.herokuapp.com/docs](https://authforge-api.herokuapp.com/docs) *(Coming Soon)*

## 📸 Screenshots

<div align="center">
  <img src="docs/images/dashboard.png" alt="AuthForge Dashboard" width="45%" />
  <img src="docs/images/login.png" alt="AuthForge Login" width="45%" />
</div>

## ✨ Features

### 🔒 **Authentication & Authorization**
- JWT-based authentication with refresh tokens
- Role-based access control with fine-grained permissions
- Secure password hashing with bcrypt
- HTTP-only cookies for enhanced security

### 👥 **User Management**
- Admin dashboard for user management
- Role assignment and modification
- User profile management
- Account security features

### 📝 **Content Management**
- Role-based content creation and management
- Post creation, editing, and publishing workflow
- Comment system with moderation
- Content ownership and visibility controls

### 📊 **Audit & Monitoring**
- Comprehensive audit logging
- User action tracking
- System activity monitoring
- Admin dashboard with analytics

### 🛡️ **Security Features**
- Input validation and sanitization
- Rate limiting and DDoS protection
- CORS and CSRF protection
- Security headers (Helmet.js)
- XSS and injection prevention

### 🚀 **Production Ready**
- Docker containerization
- Health checks and monitoring
- Error handling and logging
- Performance optimizations
- Comprehensive testing suite

## 🎭 Roles & Permissions Matrix

| Resource | Admin | Editor | Viewer |
|----------|-------|--------|--------|
| **Users** | ✅ Full Access | 👁️ Read Only | ❌ No Access |
| **Posts** | ✅ Full Access | ✅ Own Posts + Read All Published | 👁️ Read Published Only |
| **Comments** | ✅ Full Access | ✅ Own Comments + Create | ✅ Create + Read |
| **System** | ✅ Full Access | ❌ No Access | ❌ No Access |

### 👑 **Admin**
- Complete system access and user management
- View audit logs and system analytics
- Manage all content and users
- System configuration and monitoring

### ✏️ **Editor**
- Create, edit, and manage own posts
- Read all published content
- Comment and moderate own content
- Limited user profile access

### 👀 **Viewer**
- Read published posts and comments
- Create comments on published posts
- Manage own profile
- Basic user interactions

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v18 or higher)
- **MongoDB** (v5.0 or higher)
- **Docker** (optional, for containerized deployment)

### 🐳 Docker Setup (Recommended)

1. **Clone and start with Docker:**
```bash
git clone <repository-url>
cd authforge
docker-compose up --build
```

2. **Seed the database:**
```bash
docker-compose exec api npm run seed
```

3. **Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- MongoDB: localhost:27017

### 💻 Manual Setup

1. **Clone the repository:**
```bash
git clone <repository-url>
cd authforge
```

2. **Install backend dependencies:**
```bash
npm install
```

3. **Install frontend dependencies:**
```bash
cd client && npm install && cd ..
```

4. **Configure environment:**
```bash
# Update .env file with your settings
# MongoDB URI, JWT secrets, etc.
```

5. **Seed the database:**
```bash
npm run seed
```

6. **Start development servers:**
```bash
npm run dev
```

## 🔑 Default Credentials

After seeding, use these credentials to test different roles:

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@example.com | Admin123! |
| **Editor** | editor@example.com | Editor123! |
| **Viewer** | viewer@example.com | Viewer123! |

## 📡 API Documentation

### 🔐 Authentication Endpoints
```
POST   /api/auth/register     # Register new user
POST   /api/auth/login        # User login
GET    /api/auth/me           # Get current user
POST   /api/auth/refresh-token # Refresh JWT token
POST   /api/auth/logout       # User logout
GET    /api/auth/health       # Health check
```

### 👥 User Management
```
GET    /api/users             # Get all users (Admin)
GET    /api/users/:id         # Get user by ID (Admin)
POST   /api/users             # Create user (Admin)
PUT    /api/users/:id         # Update user (Admin)
DELETE /api/users/:id         # Delete user (Admin)
PUT    /api/users/profile     # Update own profile
PUT    /api/users/password    # Change password
```

### 📝 Content Management
```
GET    /api/posts             # Get posts (role-filtered)
GET    /api/posts/:id         # Get single post
POST   /api/posts             # Create post (Admin/Editor)
PUT    /api/posts/:id         # Update post (Admin/Owner)
DELETE /api/posts/:id         # Delete post (Admin/Owner)

GET    /api/posts/:id/comments # Get post comments
POST   /api/posts/:id/comments # Create comment
PUT    /api/comments/:id      # Update comment (Admin/Owner)
DELETE /api/comments/:id      # Delete comment (Admin/Owner)
```

### 🛠️ Admin Panel
```
GET    /api/admin/dashboard   # Dashboard statistics
GET    /api/admin/users       # User management
PUT    /api/admin/users/:id/role # Update user role
GET    /api/admin/posts       # All posts management
GET    /api/admin/audit-logs  # Audit log viewer
GET    /api/admin/system-info # System information
GET    /api/admin/permissions # Permission matrix
```

## 🧪 Testing

### Run Test Suite
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### Test Categories
- **Unit Tests**: Individual component testing
- **Integration Tests**: API endpoint testing
- **AuthForge Tests**: Permission matrix validation
- **Security Tests**: Authentication and authorization

## 🐳 Docker Commands

```bash
# Build and start all services
docker-compose up --build

# Start in background
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Rebuild specific service
docker-compose build api
```

## 🔧 Configuration

### Environment Variables
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/authforge
JWT_SECRET=your_super_secure_jwt_secret
JWT_EXPIRE=15m
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRE=7d
CLIENT_URL=http://localhost:3000
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Security Configuration
- **JWT Tokens**: Short-lived access tokens (15min) with refresh tokens (7 days)
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Password Policy**: Minimum 8 characters with complexity requirements
- **CORS**: Configured for specific origins
- **Headers**: Security headers via Helmet.js

## 📊 Monitoring & Logging

### Audit Logging
- All user actions are logged with timestamps
- IP addresses and user agents tracked
- Correlation IDs for request tracing
- Admin dashboard for log analysis

### Health Monitoring
- API health check endpoint
- Database connection monitoring
- Docker health checks
- Performance metrics

## 🚀 Deployment

### Production Checklist
- [ ] Update JWT secrets in production
- [ ] Configure MongoDB with authentication
- [ ] Set up SSL/TLS certificates
- [ ] Configure reverse proxy (Nginx)
- [ ] Set up monitoring and alerting
- [ ] Configure backup strategy
- [ ] Update CORS origins
- [ ] Enable production logging

### Deployment Options
1. **Docker Compose** (Recommended for development)
2. **Kubernetes** (For scalable production)
3. **Cloud Platforms** (AWS, GCP, Azure)
4. **Traditional VPS** (Manual deployment)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the test files for usage examples

---

**Built with ❤️ using the MERN stack and modern security practices.**
## 
🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 Changelog

See [CHANGELOG.md](CHANGELOG.md) for a list of changes.

## 🛡️ Security

If you discover any security-related issues, please email security@authforge.dev instead of using the issue tracker.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [MongoDB](https://www.mongodb.com/) for the excellent database
- [Express.js](https://expressjs.com/) for the robust web framework
- [React](https://reactjs.org/) for the powerful frontend library
- [Node.js](https://nodejs.org/) for the runtime environment
- All the amazing open-source contributors

---

<div align="center">
  <strong>Made with ❤️ by the AuthForge Team</strong>
  <br>
  <a href="https://github.com/yourusername/authforge">⭐ Star this repository if you found it helpful!</a>
</div>
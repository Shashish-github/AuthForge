# 🐳 Docker Deployment Guide

## 📁 Complete File Structure

```
authforge/
├── 📁 client/                          # React Frontend Application
│   ├── 📁 public/                      # Static assets
│   │   ├── index.html                  # Main HTML template
│   │   ├── favicon.ico                 # App favicon
│   │   └── manifest.json               # PWA manifest
│   ├── 📁 src/                         # React source code
│   │   ├── 📁 components/              # Reusable components
│   │   │   ├── 📁 layout/              # Layout components
│   │   │   │   └── Navbar.js           # Navigation bar
│   │   │   ├── 📁 rbac/                # RBAC components
│   │   │   │   └── PermissionGate.js   # Permission-based rendering
│   │   │   └── 📁 routing/             # Route protection
│   │   │       └── PrivateRoute.js     # Protected route wrapper
│   │   ├── 📁 context/                 # React Context providers
│   │   │   └── AuthContext.js          # Authentication context
│   │   ├── 📁 pages/                   # Page components
│   │   │   ├── 📁 admin/               # Admin-only pages
│   │   │   │   ├── AdminDashboard.js   # Admin dashboard
│   │   │   │   └── UserManagement.js   # User management
│   │   │   ├── Dashboard.js            # Main dashboard
│   │   │   ├── Home.js                 # Landing page
│   │   │   ├── Login.js                # Login page
│   │   │   ├── Register.js             # Registration page
│   │   │   ├── Posts.js                # Posts listing
│   │   │   ├── PostDetail.js           # Single post view
│   │   │   ├── CreatePost.js           # Post creation
│   │   │   ├── EditPost.js             # Post editing
│   │   │   └── NotFound.js             # 404 page
│   │   ├── 📁 utils/                   # Frontend utilities
│   │   │   └── rbac.js                 # RBAC utility functions
│   │   ├── App.js                      # Main App component
│   │   ├── index.js                    # React entry point
│   │   └── index.css                   # Global styles
│   ├── Dockerfile                      # Frontend Docker configuration
│   ├── nginx.conf                      # Nginx configuration for frontend
│   ├── package.json                    # Frontend dependencies
│   └── package-lock.json               # Locked dependency versions
│
├── 📁 controllers/                     # Express.js Controllers
│   ├── authController.js               # Authentication logic
│   ├── userController.js               # User management
│   ├── postController.js               # Post management
│   ├── commentController.js            # Comment management
│   └── adminController.js              # Admin operations
│
├── 📁 middleware/                      # Express Middleware
│   ├── auth.js                         # Authentication & authorization
│   ├── validation.js                   # Input validation
│   └── errorHandler.js                 # Error handling
│
├── 📁 models/                          # Mongoose Data Models
│   ├── User.js                         # User schema
│   ├── Post.js                         # Post schema
│   ├── Comment.js                      # Comment schema
│   └── AuditLog.js                     # Audit log schema
│
├── 📁 routes/                          # Express.js Routes
│   ├── auth.js                         # Authentication routes
│   ├── users.js                        # User routes
│   ├── posts.js                        # Post routes
│   ├── comments.js                     # Comment routes
│   └── admin.js                        # Admin routes
│
├── 📁 utils/                           # Backend Utilities
│   ├── auditLogger.js                  # Audit logging utility
│   └── permissions.js                  # Permission definitions
│
├── 📁 scripts/                         # Database & Utility Scripts
│   ├── seed.js                         # Database seeding script
│   └── mongo-init.js                   # MongoDB initialization for Docker
│
├── 📁 tests/                           # Test Files
│   ├── 📁 unit/                        # Unit tests
│   ├── 📁 integration/                 # Integration tests
│   └── setup.js                        # Test setup configuration
│
├── 📁 logs/                            # Application Logs (created at runtime)
│   ├── error.log                       # Error logs
│   ├── combined.log                    # All logs
│   └── audit.log                       # Audit logs
│
├── 📁 backups/                         # Database Backups (created at runtime)
├── 📁 ssl/                             # SSL Certificates (for production)
│
├── 📄 Docker Configuration Files
├── docker-compose.yml                  # Development Docker configuration
├── docker-compose.prod.yml             # Production Docker configuration
├── Dockerfile.backend                  # Backend Docker configuration
├── nginx.conf                          # Main Nginx configuration
├── .dockerignore                       # Docker ignore file
│
├── 📄 Environment & Configuration
├── .env                                # Environment variables (create from template)
├── .env.docker                         # Docker environment template
├── .env.example                        # Environment template
│
├── 📄 Deployment Scripts
├── deploy.sh                           # Linux/Mac deployment script
├── deploy.ps1                          # Windows PowerShell deployment script
│
├── 📄 Documentation
├── README.md                           # Main documentation
├── DEPLOYMENT.md                       # This deployment guide
│
├── 📄 Configuration Files
├── server.js                           # Express server entry point
├── healthcheck.js                      # Docker health check script
├── package.json                        # Backend dependencies
├── package-lock.json                   # Locked dependency versions
└── .gitignore                          # Git ignore file
```

## 🚀 Deployment Steps

### Step 1: Prerequisites

**Install Docker Desktop:**
- Download from: https://www.docker.com/products/docker-desktop
- Install and start Docker Desktop
- Verify installation: `docker --version` and `docker-compose --version`

### Step 2: Clone and Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd authforge

# Copy environment template
copy .env.docker .env

# Edit environment variables (important!)
notepad .env
```

### Step 3: Deploy with PowerShell Script (Windows)

```powershell
# Make sure you're in the authforge directory
cd authforge

# Run deployment script
.\deploy.ps1

# For production deployment
.\deploy.ps1 -Production

# Skip database seeding
.\deploy.ps1 -SkipSeed
```

### Step 4: Manual Deployment (Alternative)

```bash
# Create necessary directories
mkdir logs backups ssl

# Build and start services
docker-compose up --build -d

# Wait for services to start, then seed database
docker-compose exec api npm run seed
```

## 📋 Docker Services

### 1. MongoDB Database (`mongodb`)
- **Image**: `mongo:6.0`
- **Port**: `27017`
- **Volume**: `mongodb_data:/data/db`
- **Health Check**: MongoDB ping command
- **Purpose**: Primary database for the application

### 2. Backend API (`api`)
- **Build**: Custom Dockerfile (`Dockerfile.backend`)
- **Port**: `5000`
- **Dependencies**: MongoDB
- **Health Check**: Custom health endpoint
- **Purpose**: Express.js REST API server

### 3. Frontend (`frontend`)
- **Build**: Custom Dockerfile (`client/Dockerfile`)
- **Port**: `3000` (mapped to `80` in container)
- **Dependencies**: Backend API
- **Health Check**: HTTP request to root
- **Purpose**: React.js frontend application

### 4. Nginx Proxy (`nginx`) - Optional
- **Image**: `nginx:alpine`
- **Ports**: `80`, `443`
- **Purpose**: Reverse proxy and load balancer

## 🔧 Configuration Files Explained

### `docker-compose.yml`
```yaml
# Development configuration with:
# - MongoDB without authentication
# - Exposed ports for debugging
# - Volume mounts for development
# - Basic health checks
```

### `docker-compose.prod.yml`
```yaml
# Production configuration with:
# - MongoDB with authentication
# - Redis for session storage
# - SSL/TLS support
# - Enhanced security settings
# - Backup volumes
```

### `Dockerfile.backend`
```dockerfile
# Multi-stage build for Node.js backend:
# - Uses Node.js 18 Alpine for small size
# - Installs only production dependencies
# - Creates non-root user for security
# - Includes health check
# - Optimized for production
```

### `client/Dockerfile`
```dockerfile
# Multi-stage build for React frontend:
# Stage 1: Build React app with Node.js
# Stage 2: Serve with Nginx
# - Optimized production build
# - Gzip compression enabled
# - Security headers configured
```

## 🌐 Network Architecture

```
Internet
    ↓
[Nginx Proxy] :80, :443
    ↓
[Frontend] :3000 ← → [Backend API] :5000
                         ↓
                    [MongoDB] :27017
                         ↓
                    [Redis] :6379 (optional)
```

## 📊 Monitoring & Logs

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f api
docker-compose logs -f frontend
docker-compose logs -f mongodb

# Application logs (inside containers)
docker-compose exec api tail -f logs/combined.log
docker-compose exec api tail -f logs/error.log
```

### Service Status
```bash
# Check running containers
docker-compose ps

# Check service health
docker-compose exec api curl http://localhost:5000/api/auth/health
```

## 🔒 Security Considerations

### Environment Variables
- Change all default passwords
- Use strong JWT secrets (32+ characters)
- Set appropriate CORS origins
- Configure rate limiting

### SSL/TLS (Production)
```bash
# Place SSL certificates in ssl/ directory
ssl/
├── cert.pem
└── key.pem
```

### Database Security
- Enable MongoDB authentication
- Use strong database passwords
- Regular backups
- Network isolation

## 🚨 Troubleshooting

### Common Issues

**Port Already in Use:**
```bash
# Stop conflicting services
docker-compose down
netstat -ano | findstr :3000
netstat -ano | findstr :5000
```

**Database Connection Failed:**
```bash
# Check MongoDB logs
docker-compose logs mongodb

# Restart MongoDB
docker-compose restart mongodb
```

**Frontend Build Failed:**
```bash
# Check build logs
docker-compose logs frontend

# Rebuild frontend
docker-compose build frontend
```

### Health Checks
```bash
# API Health
curl http://localhost:5000/api/auth/health

# Frontend Health
curl http://localhost:3000

# Database Health
docker-compose exec mongodb mongosh --eval "db.adminCommand('ping')"
```

## 🔄 Updates & Maintenance

### Update Application
```bash
# Pull latest changes
git pull origin main

# Rebuild and restart
docker-compose down
docker-compose up --build -d
```

### Database Backup
```bash
# Create backup
docker-compose exec mongodb mongodump --out /backups/$(date +%Y%m%d_%H%M%S)

# Restore backup
docker-compose exec mongodb mongorestore /backups/20231201_120000
```

### Clean Up
```bash
# Remove unused containers and images
docker system prune -a

# Remove volumes (WARNING: This deletes data!)
docker-compose down -v
```

## 📞 Support

If you encounter issues:

1. Check the logs: `docker-compose logs -f`
2. Verify all services are running: `docker-compose ps`
3. Check environment variables in `.env`
4. Ensure ports 3000, 5000, and 27017 are available
5. Restart services: `docker-compose restart`

For additional help, refer to the main README.md file.
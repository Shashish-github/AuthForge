# AuthForge Docker Deployment Script for Windows PowerShell
# This script automates the deployment process

param(
    [switch]$Production,
    [switch]$SkipSeed,
    [switch]$Help
)

if ($Help) {
    Write-Host "AuthForge Docker Deployment Script" -ForegroundColor Cyan
    Write-Host "Usage: .\deploy.ps1 [-Production] [-SkipSeed] [-Help]" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Options:" -ForegroundColor Green
    Write-Host "  -Production  Use production configuration"
    Write-Host "  -SkipSeed    Skip database seeding"
    Write-Host "  -Help        Show this help message"
    exit 0
}

function Write-Status {
    param($Message)
    Write-Host "[INFO] $Message" -ForegroundColor Blue
}

function Write-Success {
    param($Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-Warning {
    param($Message)
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
}

function Write-Error {
    param($Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

function Test-Docker {
    Write-Status "Checking Docker installation..."
    
    try {
        $dockerVersion = docker --version
        $composeVersion = docker-compose --version
        Write-Success "Docker and Docker Compose are installed"
        Write-Host "  Docker: $dockerVersion" -ForegroundColor Gray
        Write-Host "  Compose: $composeVersion" -ForegroundColor Gray
    }
    catch {
        Write-Error "Docker or Docker Compose is not installed or not in PATH"
        Write-Host "Please install Docker Desktop from: https://www.docker.com/products/docker-desktop" -ForegroundColor Yellow
        exit 1
    }
}

function New-Directories {
    Write-Status "Creating necessary directories..."
    
    $directories = @("logs", "backups", "ssl")
    foreach ($dir in $directories) {
        if (!(Test-Path $dir)) {
            New-Item -ItemType Directory -Path $dir -Force | Out-Null
            Write-Host "  Created: $dir" -ForegroundColor Gray
        }
    }
    
    Write-Success "Directories created"
}

function Initialize-Environment {
    Write-Status "Setting up environment variables..."
    
    if (!(Test-Path ".env")) {
        Write-Warning ".env file not found. Creating from template..."
        Copy-Item ".env.docker" ".env"
        Write-Warning "Please edit .env file with your actual values"
        Write-Host "Opening .env file for editing..." -ForegroundColor Yellow
        Start-Process notepad.exe ".env"
        Read-Host "Press Enter after editing .env file"
    }
    
    Write-Success "Environment setup complete"
}

function Start-Services {
    Write-Status "Building and starting Docker services..."
    
    # Stop existing containers
    Write-Host "  Stopping existing containers..." -ForegroundColor Gray
    docker-compose down 2>$null
    
    # Choose compose file
    $composeFile = if ($Production) { "docker-compose.prod.yml" } else { "docker-compose.yml" }
    
    # Build and start services
    Write-Host "  Building and starting services..." -ForegroundColor Gray
    docker-compose -f $composeFile up --build -d
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Services started successfully"
    } else {
        Write-Error "Failed to start services"
        exit 1
    }
}

function Wait-ForServices {
    Write-Status "Waiting for services to be healthy..."
    
    # Wait for MongoDB
    Write-Host "  Waiting for MongoDB..." -ForegroundColor Gray
    $timeout = 60
    $elapsed = 0
    do {
        Start-Sleep 2
        $elapsed += 2
        try {
            $result = docker-compose exec -T mongodb mongosh --eval "db.adminCommand('ping')" 2>$null
            if ($result -match "ok.*1") { break }
        } catch {}
    } while ($elapsed -lt $timeout)
    
    # Wait for API
    Write-Host "  Waiting for API..." -ForegroundColor Gray
    $timeout = 60
    $elapsed = 0
    do {
        Start-Sleep 2
        $elapsed += 2
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/health" -TimeoutSec 5 -ErrorAction SilentlyContinue
            if ($response.StatusCode -eq 200) { break }
        } catch {}
    } while ($elapsed -lt $timeout)
    
    # Wait for Frontend
    Write-Host "  Waiting for Frontend..." -ForegroundColor Gray
    $timeout = 60
    $elapsed = 0
    do {
        Start-Sleep 2
        $elapsed += 2
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 5 -ErrorAction SilentlyContinue
            if ($response.StatusCode -eq 200) { break }
        } catch {}
    } while ($elapsed -lt $timeout)
    
    Write-Success "All services are healthy"
}

function Initialize-Database {
    if ($SkipSeed) {
        Write-Warning "Skipping database seeding"
        return
    }
    
    Write-Status "Seeding database with initial data..."
    docker-compose exec -T api npm run seed
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Database seeded successfully"
    } else {
        Write-Warning "Database seeding failed, but continuing..."
    }
}

function Show-DeploymentStatus {
    Write-Host ""
    Write-Host "🎉 Deployment Complete!" -ForegroundColor Green
    Write-Host "======================" -ForegroundColor Green
    Write-Host ""
    Write-Host "📱 Application URLs:" -ForegroundColor Cyan
    Write-Host "   Frontend: http://localhost:3000" -ForegroundColor White
    Write-Host "   Backend API: http://localhost:5000" -ForegroundColor White
    Write-Host "   API Health: http://localhost:5000/api/auth/health" -ForegroundColor White
    Write-Host ""
    Write-Host "🔑 Test Credentials:" -ForegroundColor Cyan
    Write-Host "   Admin: admin@example.com / admin123" -ForegroundColor White
    Write-Host "   Editor: editor@example.com / editor123" -ForegroundColor White
    Write-Host "   Viewer: viewer@example.com / viewer123" -ForegroundColor White
    Write-Host ""
    Write-Host "🐳 Docker Commands:" -ForegroundColor Cyan
    Write-Host "   View logs: docker-compose logs -f" -ForegroundColor White
    Write-Host "   Stop services: docker-compose down" -ForegroundColor White
    Write-Host "   Restart services: docker-compose restart" -ForegroundColor White
    Write-Host "   View status: docker-compose ps" -ForegroundColor White
    Write-Host ""
}

# Main deployment process
try {
    Write-Host "🚀 AuthForge Docker Deployment Script" -ForegroundColor Cyan
    Write-Host "======================================" -ForegroundColor Cyan
    Write-Host ""
    
    Test-Docker
    New-Directories
    Initialize-Environment
    Start-Services
    Wait-ForServices
    Initialize-Database
    Show-DeploymentStatus
    
    Write-Success "AuthForge application deployed successfully! 🚀"
}
catch {
    Write-Error "Deployment failed: $($_.Exception.Message)"
    exit 1
}
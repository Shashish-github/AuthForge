# GitHub Setup Script for AuthForge
# Run this script after creating your repository on GitHub

param(
    [Parameter(Mandatory=$true)]
    [string]$GitHubUsername,
    
    [Parameter(Mandatory=$false)]
    [string]$RepositoryName = "authforge"
)

Write-Host "🚀 Setting up GitHub repository for AuthForge..." -ForegroundColor Cyan
Write-Host "Username: $GitHubUsername" -ForegroundColor Green
Write-Host "Repository: $RepositoryName" -ForegroundColor Green
Write-Host ""

# Add remote origin
$remoteUrl = "https://github.com/$GitHubUsername/$RepositoryName.git"
Write-Host "Adding remote origin: $remoteUrl" -ForegroundColor Yellow

try {
    git remote add origin $remoteUrl
    Write-Host "✅ Remote origin added successfully" -ForegroundColor Green
} catch {
    Write-Host "⚠️ Remote origin might already exist, removing and re-adding..." -ForegroundColor Yellow
    git remote remove origin
    git remote add origin $remoteUrl
    Write-Host "✅ Remote origin updated successfully" -ForegroundColor Green
}

# Rename branch to main
Write-Host "Renaming branch to main..." -ForegroundColor Yellow
git branch -M main

# Push to GitHub
Write-Host "Pushing to GitHub..." -ForegroundColor Yellow
try {
    git push -u origin main
    Write-Host "🎉 Successfully pushed to GitHub!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Your repository is now available at:" -ForegroundColor Cyan
    Write-Host "https://github.com/$GitHubUsername/$RepositoryName" -ForegroundColor Blue
} catch {
    Write-Host "❌ Failed to push to GitHub. Please check:" -ForegroundColor Red
    Write-Host "1. Repository exists on GitHub" -ForegroundColor Yellow
    Write-Host "2. You have push permissions" -ForegroundColor Yellow
    Write-Host "3. Your GitHub credentials are set up" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Visit your repository on GitHub" -ForegroundColor White
Write-Host "2. Add a repository description" -ForegroundColor White
Write-Host "3. Add topics/tags for discoverability" -ForegroundColor White
Write-Host "4. Consider adding a repository banner image" -ForegroundColor White
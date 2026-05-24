# Simple Startup Script
$ErrorActionPreference = "Continue"

Write-Host "Starting Museum Fire Safety System..." -ForegroundColor Green

# Set up Node.js
$NodePath = "H:\me\museum-fire-safety-v4\node-portable\node-v20.11.0-win-x64"
$env:PATH = "$NodePath;$env:PATH"

# Go to project directory
Set-Location "H:\me\museum-fire-safety-v4"

# Check node works
try {
    Write-Host "Node version:" (node --version) -ForegroundColor Cyan
    Write-Host "npm version:" (npm --version) -ForegroundColor Cyan
} catch {
    Write-Host "Node not working properly" -ForegroundColor Red
}

# Generate Prisma
Write-Host "Generating Prisma Client..." -ForegroundColor Cyan
npx prisma generate

# Clean .next cache
Write-Host "Cleaning cache..." -ForegroundColor Cyan
if (Test-Path ".next") {
    Remove-Item -Recurse -Force .next
}

# Start dev server
Write-Host "Starting dev server at http://localhost:3000" -ForegroundColor Green
npm run dev

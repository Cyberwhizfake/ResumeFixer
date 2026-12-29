#!/bin/bash

# ResumeFixer - Quick Setup Script
# Usage: bash setup.sh

set -e

echo "🚀 ResumeFixer Setup"
echo "==================="

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Install from https://nodejs.org"
    exit 1
fi
echo "✅ Node.js $(node -v)"

# Check npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm not found"
    exit 1
fi
echo "✅ npm $(npm -v)"

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL not found. Install via:"
    echo "   macOS: brew install postgresql@15"
    echo "   Linux: sudo apt install postgresql"
    echo "   Windows: https://www.postgresql.org/download/windows/"
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi
echo "✅ PostgreSQL ready"

# Install dependencies
echo ""
echo "📦 Installing npm dependencies..."
npm install

# Create .env.local
if [ ! -f .env.local ]; then
    echo ""
    echo "📝 Creating .env.local"
    cp .env.example .env.local
    echo "⚠️  Fill in .env.local with:"
    echo "   - ANTHROPIC_API_KEY (from console.anthropic.com)"
    echo "   - DATABASE_URL (PostgreSQL connection)"
    echo "   - RAZORPAY_KEY_ID and RAZORPAY_SECRET (optional)"
    echo "   - JWT_SECRET (can generate: openssl rand -base64 32)"
else
    echo "✅ .env.local exists"
fi

# Check database
echo ""
echo "🗄️  Setting up database..."
if ! psql -lqt | cut -d \| -f 1 | grep -qw resume_fixer; then
    echo "Creating database 'resume_fixer'..."
    createdb resume_fixer 2>/dev/null || echo "⚠️  Could not auto-create. Run: createdb resume_fixer"
else
    echo "✅ Database 'resume_fixer' exists"
fi

# Load schema
if [ -f db/schema.sql ]; then
    echo "Loading schema..."
    psql resume_fixer < db/schema.sql 2>/dev/null || echo "⚠️  Could not load schema. Run: psql resume_fixer < db/schema.sql"
    echo "✅ Schema loaded"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "📖 Next steps:"
echo "   1. Fill in .env.local with your API keys"
echo "   2. npm run dev"
echo "   3. Open http://localhost:3000"
echo ""
echo "Need help? Check GETTING_STARTED.md"

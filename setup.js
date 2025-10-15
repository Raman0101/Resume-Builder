#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Resume & Portfolio Builder...\n');

// Check if Node.js version is compatible
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);

if (majorVersion < 16) {
  console.error('❌ Node.js version 16 or higher is required. Current version:', nodeVersion);
  process.exit(1);
}

console.log('✅ Node.js version check passed:', nodeVersion);

// Install root dependencies
console.log('\n📦 Installing root dependencies...');
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Root dependencies installed');
} catch (error) {
  console.error('❌ Failed to install root dependencies:', error.message);
  process.exit(1);
}

// Install server dependencies
console.log('\n📦 Installing server dependencies...');
try {
  execSync('cd server && npm install', { stdio: 'inherit' });
  console.log('✅ Server dependencies installed');
} catch (error) {
  console.error('❌ Failed to install server dependencies:', error.message);
  process.exit(1);
}

// Install client dependencies
console.log('\n📦 Installing client dependencies...');
try {
  execSync('cd client && npm install', { stdio: 'inherit' });
  console.log('✅ Client dependencies installed');
} catch (error) {
  console.error('❌ Failed to install client dependencies:', error.message);
  process.exit(1);
}

// Create necessary directories
console.log('\n📁 Creating necessary directories...');
const directories = [
  'server/temp',
  'server/uploads',
  'public/pdfs',
  'client/dist'
];

directories.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✅ Created directory: ${dir}`);
  } else {
    console.log(`✅ Directory already exists: ${dir}`);
  }
});

// Copy environment file if it doesn't exist
console.log('\n⚙️  Setting up environment configuration...');
const envExamplePath = 'server/env.example';
const envPath = 'server/.env';

if (!fs.existsSync(envPath)) {
  if (fs.existsSync(envExamplePath)) {
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ Created .env file from template');
    console.log('⚠️  Please update server/.env with your actual configuration values');
  } else {
    console.log('⚠️  No env.example file found, please create server/.env manually');
  }
} else {
  console.log('✅ .env file already exists');
}

// Create client environment file
const clientEnvPath = 'client/.env';
if (!fs.existsSync(clientEnvPath)) {
  const clientEnvContent = `VITE_API_URL=http://localhost:5000/api\n`;
  fs.writeFileSync(clientEnvPath, clientEnvContent);
  console.log('✅ Created client/.env file');
} else {
  console.log('✅ Client .env file already exists');
}

console.log('\n🎉 Setup completed successfully!');
console.log('\n📋 Next steps:');
console.log('1. Update server/.env with your MongoDB Atlas connection string');
console.log('2. Update server/.env with your Cloudinary credentials');
console.log('3. Update server/.env with a secure JWT secret');
console.log('4. Run "npm run dev" to start the development servers');
console.log('5. Visit http://localhost:5173 to view the application');
console.log('\n📚 For deployment instructions, see the README.md file');
console.log('\n🔧 Available commands:');
console.log('  npm run dev          - Start development servers');
console.log('  npm run server       - Start only the backend server');
console.log('  npm run client       - Start only the frontend client');
console.log('  npm run build        - Build the frontend for production');
console.log('  npm start            - Start production server');
console.log('  npm run install-all  - Install all dependencies');


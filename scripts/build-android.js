#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Starting Android Production Build...\n');

// Check if eas-cli is installed
try {
  execSync('eas --version', { stdio: 'pipe' });
} catch (error) {
  console.log('❌ EAS CLI not found. Installing...');
  execSync('npm install -g @expo/eas-cli', { stdio: 'inherit' });
}

// Check if app.json exists
if (!fs.existsSync('app.json')) {
  console.log('❌ app.json not found. Please make sure you are in the project root.');
  process.exit(1);
}

// Check if icon exists
if (!fs.existsSync('assets/images/app-icon.png')) {
  console.log('⚠️  Warning: app-icon.png not found.');
  console.log('   Please convert the SVG icon to PNG format first.');
  console.log('   You can use online tools like:');
  console.log('   - https://convertio.co/svg-png/');
  console.log('   - https://cloudconvert.com/svg-to-png');
  console.log('   - Or use design tools like Figma, Sketch, or Adobe Illustrator\n');
}

console.log('📱 Building Android APK...\n');

try {
  // Build the APK
  execSync('eas build --platform android --profile production', { 
    stdio: 'inherit',
    cwd: process.cwd()
  });
  
  console.log('\n✅ Build completed successfully!');
  console.log('📦 Your APK should be available in the EAS dashboard.');
  
} catch (error) {
  console.log('\n❌ Build failed. Please check the error messages above.');
  process.exit(1);
}

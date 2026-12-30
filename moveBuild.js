// Puts the built website where the backend serves it from.
const fs = require('fs');
const path = require('path');

const buildPath = path.join(__dirname, 'frontend', 'build');
const publicPath = path.join(__dirname, 'backend', 'src', 'public');

// Clear the old build first, so a repeated deploy never mixes two versions.
fs.rmSync(publicPath, { recursive: true, force: true });
fs.cpSync(buildPath, publicPath, { recursive: true });
console.log('Copied the website build to backend/src/public');

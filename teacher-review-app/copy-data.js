const fs = require('fs');
const path = require('path');

// Create dist/data directory if it doesn't exist
const distDataDir = path.join(__dirname, 'dist', 'data');
if (!fs.existsSync(distDataDir)) {
  fs.mkdirSync(distDataDir, { recursive: true });
  console.log('Created dist/data directory');
}

// Copy teachers.json to dist/data
try {
  const teachersData = fs.readFileSync(path.join(__dirname, 'data', 'teachers.json'));
  fs.writeFileSync(path.join(distDataDir, 'teachers.json'), teachersData);
  console.log('Copied teachers.json to dist/data');
} catch (error) {
  console.error('Error copying teachers.json:', error);
}

// Copy reviews.json to dist/data
try {
  const reviewsData = fs.readFileSync(path.join(__dirname, 'data', 'reviews.json'));
  fs.writeFileSync(path.join(distDataDir, 'reviews.json'), reviewsData);
  console.log('Copied reviews.json to dist/data');
} catch (error) {
  console.error('Error copying reviews.json:', error);
}

console.log('Data files copied successfully!');

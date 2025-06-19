const fs = require('fs');
const path = require('path');

// Data file paths
const TEACHERS_FILE = path.join(__dirname, 'data', 'teachers.json');
const REVIEWS_FILE = path.join(__dirname, 'data', 'reviews.json');

// Create data directory if it doesn't exist
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'));
  console.log('Created data directory');
}

// Sample teacher data
const sampleTeachers = [
  {
    "id": "1001",
    "name": "Dr. Sarah Johnson",
    "field": "Computer Science",
    "experience": 12,
    "bio": "Dr. Johnson specializes in artificial intelligence and machine learning. She has published numerous papers on neural networks and deep learning applications.",
    "photo": ""
  },
  {
    "id": "1002",
    "name": "Prof. Michael Chen",
    "field": "Mathematics",
    "experience": 15,
    "bio": "Professor Chen is an expert in abstract algebra and number theory. His research focuses on cryptographic applications of algebraic structures.",
    "photo": ""
  },
  {
    "id": "1003",
    "name": "Dr. Emily Rodriguez",
    "field": "Physics",
    "experience": 8,
    "bio": "Dr. Rodriguez specializes in quantum mechanics and theoretical physics. She is passionate about making complex physics concepts accessible to students.",
    "photo": ""
  },
  {
    "id": "1004",
    "name": "Prof. James Wilson",
    "field": "English Literature",
    "experience": 20,
    "bio": "Professor Wilson is an authority on 19th century British literature with a focus on the works of Charles Dickens and Jane Austen.",
    "photo": ""
  },
  {
    "id": "1005",
    "name": "Dr. Aisha Patel",
    "field": "Biology",
    "experience": 10,
    "bio": "Dr. Patel's research focuses on molecular biology and genetics. She has contributed significantly to the field of gene editing technologies.",
    "photo": ""
  }
];

// Sample review data
const sampleReviews = [
  {
    "id": "2001",
    "teacherId": "1001",
    "teacherName": "Dr. Sarah Johnson",
    "studentName": "Anonymous Student",
    "comment": "Dr. Johnson's AI course was challenging but incredibly rewarding. Her explanations of complex concepts were clear and she was always available for questions.",
    "metrics": {
      "teaching": 5,
      "knowledge": 5,
      "engagement": 4,
      "approachability": 4,
      "responsiveness": 5
    },
    "rating": 4.6,
    "createdAt": "2025-01-15T10:30:00Z",
    "status": "approved",
    "sentiment": "positive"
  },
  {
    "id": "2002",
    "teacherId": "1001",
    "teacherName": "Dr. Sarah Johnson",
    "studentName": "Anonymous Student",
    "comment": "The machine learning course was well-structured, but I found the pace a bit too fast at times. Dr. Johnson knows her subject extremely well.",
    "metrics": {
      "teaching": 4,
      "knowledge": 5,
      "engagement": 3,
      "approachability": 4,
      "responsiveness": 3
    },
    "rating": 3.8,
    "createdAt": "2025-02-10T14:15:00Z",
    "status": "approved",
    "sentiment": "neutral"
  },
  {
    "id": "2003",
    "teacherId": "1002",
    "teacherName": "Prof. Michael Chen",
    "studentName": "Anonymous Student",
    "comment": "Professor Chen makes abstract algebra interesting and approachable. His passion for mathematics is contagious!",
    "metrics": {
      "teaching": 5,
      "knowledge": 5,
      "engagement": 5,
      "approachability": 4,
      "responsiveness": 4
    },
    "rating": 4.6,
    "createdAt": "2025-01-20T09:45:00Z",
    "status": "approved",
    "sentiment": "positive"
  },
  {
    "id": "2004",
    "teacherId": "1003",
    "teacherName": "Dr. Emily Rodriguez",
    "studentName": "Anonymous Student",
    "comment": "Dr. Rodriguez's quantum physics class was mind-blowing. She has a unique ability to make complex theories understandable.",
    "metrics": {
      "teaching": 5,
      "knowledge": 5,
      "engagement": 5,
      "approachability": 5,
      "responsiveness": 4
    },
    "rating": 4.8,
    "createdAt": "2025-02-05T11:20:00Z",
    "status": "approved",
    "sentiment": "positive"
  },
  {
    "id": "2005",
    "teacherId": "1004",
    "teacherName": "Prof. James Wilson",
    "studentName": "Anonymous Student",
    "comment": "Professor Wilson's lectures on Dickens were insightful, but the course workload was overwhelming at times.",
    "metrics": {
      "teaching": 4,
      "knowledge": 5,
      "engagement": 4,
      "approachability": 3,
      "responsiveness": 3
    },
    "rating": 3.8,
    "createdAt": "2025-01-25T13:10:00Z",
    "status": "approved",
    "sentiment": "neutral"
  },
  {
    "id": "2006",
    "teacherId": "1005",
    "teacherName": "Dr. Aisha Patel",
    "studentName": "Anonymous Student",
    "comment": "Dr. Patel's molecular biology course was excellent. The lab sessions were particularly helpful in understanding the theoretical concepts.",
    "metrics": {
      "teaching": 5,
      "knowledge": 5,
      "engagement": 4,
      "approachability": 5,
      "responsiveness": 5
    },
    "rating": 4.8,
    "createdAt": "2025-02-15T10:00:00Z",
    "status": "approved",
    "sentiment": "positive"
  }
];

// Write sample data to files if they don't exist or are empty
if (!fs.existsSync(TEACHERS_FILE) || fs.readFileSync(TEACHERS_FILE, 'utf8') === '[]') {
  fs.writeFileSync(TEACHERS_FILE, JSON.stringify(sampleTeachers, null, 2));
  console.log('Initialized teachers database with sample data');
} else {
  console.log('Teachers database already exists and has data');
}

if (!fs.existsSync(REVIEWS_FILE) || fs.readFileSync(REVIEWS_FILE, 'utf8') === '[]') {
  fs.writeFileSync(REVIEWS_FILE, JSON.stringify(sampleReviews, null, 2));
  console.log('Initialized reviews database with sample data');
} else {
  console.log('Reviews database already exists and has data');
}

console.log('Database initialization complete!');

import axios from 'axios';
import { io } from 'socket.io-client';

// Constants
const BASE_URL = 'http://localhost:5001';
const TEACHERS_STORAGE_KEY = 'teacherReviewApp_teachers';
const REVIEWS_STORAGE_KEY = 'teacherReviewApp_reviews';

// Network status tracking
const networkStatus = {
  isOnline: navigator.onLine,
  lastChecked: Date.now()
};

// Check if we're in a production environment (GitHub Pages or Netlify)
const isProduction = window.location.hostname !== 'localhost' && 
                    window.location.hostname !== '127.0.0.1';

// Set base URL for API requests
const API_BASE_URL = isProduction 
  ? '' // Empty for production - we'll use direct paths to JSON files
  : `${BASE_URL}/api`;

// Listen for online/offline events
window.addEventListener('online', () => {
  console.log('Application is online');
  networkStatus.isOnline = true;
  networkStatus.lastChecked = Date.now();
  // Dispatch a custom event that components can listen for
  window.dispatchEvent(new CustomEvent('app:online'));
});

window.addEventListener('offline', () => {
  console.log('Application is offline');
  networkStatus.isOnline = false;
  networkStatus.lastChecked = Date.now();
  // Dispatch a custom event that components can listen for
  window.dispatchEvent(new CustomEvent('app:offline'));
});

// Function to check if we're actually online by pinging the server
const checkServerConnectivity = async (): Promise<boolean> => {
  if (!navigator.onLine) return false;
  
  try {
    // Only check connectivity if we haven't checked in the last minute
    if (Date.now() - networkStatus.lastChecked < 60000) {
      return networkStatus.isOnline;
    }
    
    // For production, we're always "online" since we use static files
    if (isProduction) {
      return true;
    }
    
    // Try to fetch a small resource from the server
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(`${isProduction ? '' : BASE_URL}/health`, {
      method: 'GET',
      signal: controller.signal,
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache' }
    });
    
    clearTimeout(timeoutId);
    
    networkStatus.isOnline = response.ok;
    networkStatus.lastChecked = Date.now();
    
    if (networkStatus.isOnline) {
      window.dispatchEvent(new CustomEvent('app:online'));
    } else {
      window.dispatchEvent(new CustomEvent('app:offline'));
    }
    
    return networkStatus.isOnline;
  } catch (error) {
    console.warn('Error checking server connectivity:', error);
    networkStatus.isOnline = false;
    networkStatus.lastChecked = Date.now();
    window.dispatchEvent(new CustomEvent('app:offline'));
    return false;
  }
};

// Export connectivity check for components to use
export const checkConnectivity = checkServerConnectivity;

// Load initial data from JSON files
const loadInitialData = async () => {
  console.log('Loading initial data...');
  
  // Check connectivity first
  const isConnected = await checkServerConnectivity();
  console.log(`Server connectivity check: ${isConnected ? 'ONLINE' : 'OFFLINE'}`);
  
  // Load teachers data if not already in localStorage or if we're online (to refresh data)
  const shouldLoadTeachers = !localStorage.getItem(TEACHERS_STORAGE_KEY) || 
                            (isConnected && Date.now() - (parseInt(localStorage.getItem('teachersLastUpdated') || '0')) > 3600000); // 1 hour
  
  if (shouldLoadTeachers) {
    try {
      // First try to load from the server if we're connected
      let teachersData;
      if (isConnected) {
        try {
          // In production, go straight to static files
          // In development, try API first
          if (isProduction) {
            try {
              const fileResponse = await fetch('/data/teachers.json', {
                headers: { 'Cache-Control': 'no-cache' }
              });
              
              if (fileResponse.ok) {
                teachersData = await fileResponse.json();
                console.log('Loaded teachers data from static file (production)');
              } else {
                console.error('Failed to load teachers.json in production');
              }
            } catch (error) {
              console.error('Error loading teachers.json in production:', error);
            }
          } else {
            // Development flow - try API first
            try {
              const apiResponse = await fetch(`${BASE_URL}/api/teachers`, {
                headers: { 'Cache-Control': 'no-cache' }
              });
              
              if (apiResponse.ok) {
                teachersData = await apiResponse.json();
                console.log('Loaded teachers data from API');
              } else {
                // If API fails, try to load from static file
                const fileResponse = await fetch(`${BASE_URL}/data/teachers.json`, {
                  headers: { 'Cache-Control': 'no-cache' }
                });
                
                if (fileResponse.ok) {
                  teachersData = await fileResponse.json();
                  console.log('Loaded teachers data from static file');
                }
              }
            } catch (error) {
              console.error('Error loading teachers data in development:', error);
            }  
          }
        } catch (error) {
          console.warn('Could not load teachers from server:', error);
        }
      }
      
      // If we couldn't get data from the server, use the default data
      if (!teachersData) {
        // Check if we have data in localStorage first
        const cachedData = localStorage.getItem(TEACHERS_STORAGE_KEY);
        if (cachedData) {
          teachersData = JSON.parse(cachedData);
          console.log('Using cached teachers data from localStorage');
        } else {
          // Use hardcoded default data as last resort
          teachersData = [
            {
              "id": "1001",
              "name": "Dr. Sarah Johnson",
              "field": "Computer Science",
              "experience": 12,
              "bio": "Dr. Johnson specializes in artificial intelligence and machine learning.",
              "photo": ""
            },
            {
              "id": "1002",
              "name": "Prof. Michael Chen",
              "field": "Mathematics",
              "experience": 15,
              "bio": "Professor Chen is an expert in abstract algebra and number theory.",
              "photo": ""
            },
            {
              "id": "1003",
              "name": "Dr. Emily Rodriguez",
              "field": "Physics",
              "experience": 8,
              "bio": "Dr. Rodriguez specializes in quantum mechanics and theoretical physics.",
              "photo": ""
            }
          ];
          console.log('Using default teachers data');
        }
      }
      
      // Save to localStorage
      localStorage.setItem(TEACHERS_STORAGE_KEY, JSON.stringify(teachersData));
      localStorage.setItem('teachersLastUpdated', Date.now().toString());
    } catch (error) {
      console.error('Failed to initialize teachers data:', error);
    }
  } else {
    console.log('Using existing teachers data from localStorage');
  }
  
  // Load reviews data with similar approach
  const shouldLoadReviews = !localStorage.getItem(REVIEWS_STORAGE_KEY) || 
                           (isConnected && Date.now() - (parseInt(localStorage.getItem('reviewsLastUpdated') || '0')) > 3600000); // 1 hour
  
  if (shouldLoadReviews) {
    try {
      // First try to load from the server if we're connected
      let reviewsData;
      if (isConnected) {
        try {
          // In production, go straight to static files
          // In development, try API first
          if (isProduction) {
            try {
              const fileResponse = await fetch('/data/reviews.json', {
                headers: { 'Cache-Control': 'no-cache' }
              });
              
              if (fileResponse.ok) {
                reviewsData = await fileResponse.json();
                console.log('Loaded reviews data from static file (production)');
              } else {
                console.error('Failed to load reviews.json in production');
              }
            } catch (error) {
              console.error('Error loading reviews.json in production:', error);
            }
          } else {
            // Development flow - try API first
            try {
              const apiResponse = await fetch(`${BASE_URL}/api/reviews`, {
                headers: { 'Cache-Control': 'no-cache' }
              });
              
              if (apiResponse.ok) {
                reviewsData = await apiResponse.json();
                console.log('Loaded reviews data from API');
              } else {
                // If API fails, try to load from static file
                const fileResponse = await fetch(`${BASE_URL}/data/reviews.json`, {
                  headers: { 'Cache-Control': 'no-cache' }
                });
                
                if (fileResponse.ok) {
                  reviewsData = await fileResponse.json();
                  console.log('Loaded reviews data from static file');
                }
              }
            } catch (error) {
              console.error('Error loading reviews data in development:', error);
            }  
          }
        } catch (error) {
          console.warn('Could not load reviews from server:', error);
        }
      }
      
      // If we couldn't get data from the server, use default data
      if (!reviewsData) {
        // Check if we have data in localStorage first
        const cachedData = localStorage.getItem(REVIEWS_STORAGE_KEY);
        if (cachedData) {
          reviewsData = JSON.parse(cachedData);
          console.log('Using cached reviews data from localStorage');
        } else {
          // Use hardcoded default data as last resort
          reviewsData = [
            {
              "id": "2001",
              "teacherId": "1001",
              "teacherName": "Dr. Sarah Johnson",
              "studentName": "Anonymous Student",
              "comment": "Dr. Johnson's AI course was challenging but incredibly rewarding.",
              "metrics": {
                "teaching": 5,
                "knowledge": 5,
                "engagement": 4,
                "approachability": 4,
                "responsiveness": 5
              },
              "rating": 4.6,
              "createdAt": "2023-01-15T10:30:00Z",
              "status": "approved",
              "sentiment": "positive"
            },
            {
              "id": "2002",
              "teacherId": "1002",
              "teacherName": "Prof. Michael Chen",
              "studentName": "Anonymous Student",
              "comment": "Professor Chen makes abstract algebra interesting and approachable.",
              "metrics": {
                "teaching": 5,
                "knowledge": 5,
                "engagement": 5,
                "approachability": 4,
                "responsiveness": 4
              },
              "rating": 4.6,
              "createdAt": "2023-01-20T09:45:00Z",
              "status": "approved",
              "sentiment": "positive"
            }
          ];
          console.log('Using default reviews data');
        }
      }
      
      // Save to localStorage
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviewsData));
      localStorage.setItem('reviewsLastUpdated', Date.now().toString());
    } catch (error) {
      console.error('Failed to initialize reviews data:', error);
    }
  } else {
    console.log('Using existing reviews data from localStorage');
  }
};

// Load initial data
loadInitialData();

// Create axios instance with timeout and error handling
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 second timeout (increased from 10s)
  maxContentLength: 5 * 1024 * 1024, // 5MB max content length
});

// Add response interceptor for error handling and production environment fallback
api.interceptors.response.use(
  response => response,
  error => {
    // Log the error for debugging
    console.error('API Error:', error);
    
    // Always check for production environment first
    if (isProduction) {
      console.log('In production environment, using local data');
      // Handle production environment fallbacks
      if (error.config.url.includes('/teachers')) {
        const localTeachers = localStorage.getItem(TEACHERS_STORAGE_KEY);
        if (localTeachers) {
          console.log('Using local teachers data for production environment');
          // If requesting a specific teacher by ID
          if (error.config.url.match(/\/teachers\/[^/]+$/)) {
            const teacherId = error.config.url.split('/').pop();
            const teachers = JSON.parse(localTeachers);
            const teacher = teachers.find((t: any) => t.id === teacherId);
            if (teacher) {
              return Promise.resolve({ data: teacher });
            }
          } else {
            // Return all teachers
            return Promise.resolve({ data: JSON.parse(localTeachers) });
          }
        }
      }
      
      // Handle reviews in production
      if (error.config.url.includes('/reviews')) {
        const localReviews = localStorage.getItem(REVIEWS_STORAGE_KEY);
        if (localReviews) {
          console.log('Using local reviews data for production environment');
          // If requesting reviews for a specific teacher
          if (error.config.url.includes('/teacher/')) {
            const teacherId = error.config.url.split('/').pop();
            const reviews = JSON.parse(localReviews);
            const teacherReviews = reviews.filter((r: any) => r.teacherId === teacherId);
            return Promise.resolve({ data: teacherReviews });
          } else {
            // Return all reviews
            return Promise.resolve({ data: JSON.parse(localReviews) });
          }
        }
      }
    }
    
    // For development, only use fallback if server is not available
    if (error.message === 'Cannot connect to server. Please check your internet connection.') {
      // Check if we're requesting teachers
      if (error.config.url.includes('/teachers')) {
        const localTeachers = localStorage.getItem(TEACHERS_STORAGE_KEY);
        if (localTeachers) {
          console.log('Using local teachers data for production environment');
          // If requesting a specific teacher by ID
          if (error.config.url.match(/\/teachers\/[^/]+$/)) {
            const teacherId = error.config.url.split('/').pop();
            const teachers = JSON.parse(localTeachers);
            const teacher = teachers.find((t: any) => t.id === teacherId);
            if (teacher) {
              return Promise.resolve({ data: teacher });
            }
          } else {
            // Return all teachers
            return Promise.resolve({ data: JSON.parse(localTeachers) });
          }
        }
      }
      
      // Check if we're requesting reviews
      if (error.config.url.includes('/reviews')) {
        const localReviews = localStorage.getItem(REVIEWS_STORAGE_KEY);
        if (localReviews) {
          console.log('Using local reviews data for production environment');
          // If requesting reviews for a specific teacher
          if (error.config.url.includes('/teacher/')) {
            const teacherId = error.config.url.split('/').pop();
            const reviews = JSON.parse(localReviews);
            const teacherReviews = reviews.filter((r: any) => r.teacherId === teacherId);
            return Promise.resolve({ data: teacherReviews });
          } else {
            // Return all reviews
            return Promise.resolve({ data: JSON.parse(localReviews) });
          }
        }
      }
    }
    
    // If the server responded with an error message, use it
    if (error.response && error.response.data) {
      if (error.response.data.message) {
        error.message = error.response.data.message;
      }
      
      // Add details if available
      if (error.response.data.details) {
        error.details = error.response.data.details;
      }
    }
    
    // Provide better error messages based on common issues
    if (error.code === 'ECONNABORTED') {
      error.message = 'Request timed out. Your image may be too large to upload.';
    } else if (!error.response) {
      error.message = 'Cannot connect to server. Please check your internet connection.';
    }
    
    return Promise.reject(error);
  }
);

// Create socket connection (will be disabled for production environments)
export const socket = io(isProduction ? undefined : BASE_URL, {
  reconnectionAttempts: 10,
  reconnectionDelay: 1000,
  timeout: 20000,
  transports: ['websocket', 'polling'],
  // Disable automatic connection for production environments
  autoConnect: !isProduction
});

// Add logging for socket connection events
socket.on('connect', () => {
  console.log('Socket connected successfully');
});

socket.on('connect_error', (error) => {
  console.error('Socket connection error:', error.message);
});

socket.on('reconnect_attempt', (attemptNumber) => {
  console.log(`Socket reconnection attempt #${attemptNumber}`);
});

socket.on('reconnect', (attemptNumber) => {
  console.log(`Socket reconnected after ${attemptNumber} attempts`);
});

socket.on('reconnect_failed', () => {
  console.error('Socket reconnection failed after maximum attempts');
});

// Helper function to generate a unique ID for GitHub Pages mode
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
};

// API endpoints
export const teacherApi = {
  getAll: () => api.get('/teachers'),
  getById: (id: string) => api.get(`/teachers/${id}`),
  create: (teacher: any) => {
    // For production environments, save to localStorage directly
    if (isProduction) {
      const localTeachers = localStorage.getItem(TEACHERS_STORAGE_KEY);
      const teachers = localTeachers ? JSON.parse(localTeachers) : [];
      const newTeacher = { ...teacher, id: generateId() };
      teachers.push(newTeacher);
      localStorage.setItem(TEACHERS_STORAGE_KEY, JSON.stringify(teachers));
      return Promise.resolve({ data: newTeacher });
    }
    return api.post('/teachers', teacher);
  },
  update: (id: string, teacher: any) => {
    // For production environments, update in localStorage directly
    if (isProduction) {
      const localTeachers = localStorage.getItem(TEACHERS_STORAGE_KEY);
      if (localTeachers) {
        const teachers = JSON.parse(localTeachers);
        const index = teachers.findIndex((t: any) => t.id === id);
        if (index !== -1) {
          const updatedTeacher = { ...teachers[index], ...teacher };
          teachers[index] = updatedTeacher;
          localStorage.setItem(TEACHERS_STORAGE_KEY, JSON.stringify(teachers));
          return Promise.resolve({ data: updatedTeacher });
        }
      }
    }
    return api.put(`/teachers/${id}`, teacher);
  },
  delete: (id: string) => {
    // For production environments, delete from localStorage directly
    if (isProduction) {
      const localTeachers = localStorage.getItem(TEACHERS_STORAGE_KEY);
      if (localTeachers) {
        const teachers = JSON.parse(localTeachers);
        const filtered = teachers.filter((t: any) => t.id !== id);
        localStorage.setItem(TEACHERS_STORAGE_KEY, JSON.stringify(filtered));
        return Promise.resolve({ data: { success: true } });
      }
    }
    return api.delete(`/teachers/${id}`);
  },
};

export const reviewApi = {
  getAll: () => api.get('/reviews'),
  getByTeacherId: (teacherId: string) => api.get(`/reviews/teacher/${teacherId}`),
  create: (review: any) => {
    try {
      console.log('Creating review:', review);
      
      // For production environments, save to localStorage directly
      if (isProduction) {
        try {
          const localReviews = localStorage.getItem(REVIEWS_STORAGE_KEY);
          const reviews = localReviews ? JSON.parse(localReviews) : [];
          const newReview = { 
            ...review, 
            id: generateId(),
            createdAt: new Date().toISOString(),
            status: 'approved', // Auto-approve for production
            sentiment: 'positive' // Default sentiment
          };
          reviews.push(newReview);
          localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
          console.log('Review saved to localStorage successfully');
          
          // Update teacher rating
          try {
            const localTeachers = localStorage.getItem(TEACHERS_STORAGE_KEY);
            if (localTeachers) {
              const teachers = JSON.parse(localTeachers);
              const teacherIndex = teachers.findIndex((t: any) => t.id === review.teacherId);
              if (teacherIndex !== -1) {
                // Get all reviews for this teacher
                const teacherReviews = reviews.filter((r: any) => r.teacherId === review.teacherId && r.status === 'approved');
                if (teacherReviews.length > 0) {
                  // Calculate average rating
                  const totalRating = teacherReviews.reduce((sum: number, r: any) => sum + r.rating, 0);
                  const averageRating = totalRating / teacherReviews.length;
                  // Update teacher rating
                  teachers[teacherIndex].rating = parseFloat(averageRating.toFixed(1));
                  localStorage.setItem(TEACHERS_STORAGE_KEY, JSON.stringify(teachers));
                }
              }
            }
          } catch (error) {
            console.error('Error updating teacher rating:', error);
            // Continue anyway, this is not critical
          }
          
          return Promise.resolve({ data: newReview });
        } catch (error) {
          console.error('Error saving review to localStorage:', error);
          return Promise.reject(new Error('Failed to save review. Please try again.'));
        }
      }
      
      // For development, send to server
      return api.post('/reviews', review);
    } catch (error) {
      console.error('Unexpected error in reviewApi.create:', error);
      return Promise.reject(error);
    }
  },
  updateStatus: (id: string, status: string) => {
    // For production environments, update status in localStorage directly
    if (isProduction) {
      const localReviews = localStorage.getItem(REVIEWS_STORAGE_KEY);
      if (localReviews) {
        const reviews = JSON.parse(localReviews);
        const index = reviews.findIndex((r: any) => r.id === id);
        if (index !== -1) {
          reviews[index].status = status;
          localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
          return Promise.resolve({ data: reviews[index] });
        }
      }
    }
    return api.patch(`/reviews/${id}/status`, { status });
  },
  delete: (id: string) => {
    // For production environments, delete from localStorage directly
    if (isProduction) {
      const localReviews = localStorage.getItem(REVIEWS_STORAGE_KEY);
      if (localReviews) {
        const reviews = JSON.parse(localReviews);
        const filtered = reviews.filter((r: any) => r.id !== id);
        localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(filtered));
        return Promise.resolve({ data: { success: true } });
      }
    }
    return api.delete(`/reviews/${id}`);
  },
};

export const authApi = {
  login: (credentials: { username: string; password: string }) => {
    // For production environments, simulate login
    if (isProduction) {
      // Default admin credentials for GitHub Pages demo
      if (credentials.username === 'admin' && credentials.password === 'admin123') {
        return Promise.resolve({ 
          data: { 
            token: 'demo-token',
            user: { username: 'admin', role: 'admin' } 
          } 
        });
      } else {
        return Promise.reject(new Error('Invalid credentials'));
      }
    }
    return api.post('/auth/login', credentials);
  },
};

// Type definitions
export interface Teacher {
  id: string;
  name: string;
  field: string;
  experience: number;
  bio: string;
  rating?: number;
  photo?: string;
}

export interface ReviewMetrics {
  teaching: number;
  knowledge: number;
  engagement: number;
  approachability: number;
  responsiveness: number;
}

export interface Review {
  id: string;
  teacherId: string;
  teacherName: string;
  studentName: string;
  comment: string;
  metrics: ReviewMetrics;
  rating: number;
  createdAt: string;
  status: 'approved' | 'pending' | 'flagged' | 'removed';
  sentiment: 'positive' | 'neutral' | 'negative';
}

// Helper to set up socket.io listeners
export function setupSocketListeners(
  onTeacherUpdate: () => void,
  onReviewUpdate: () => void
) {
  // Skip socket connection for production environments
  if (isProduction) {
    console.log('Socket connections are disabled in production environments');
    return () => {};
  }
  
  socket.on('teacher_updated', onTeacherUpdate);
  socket.on('review_updated', onReviewUpdate);

  return () => {
    socket.off('teacher_updated', onTeacherUpdate);
    socket.off('review_updated', onReviewUpdate);
  };
} 
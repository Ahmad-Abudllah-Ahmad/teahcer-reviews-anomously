import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import TeacherCard from '../components/TeacherCard';
import SearchBar from '../components/SearchBar';
import { socket, setupSocketListeners, teacherApi, checkConnectivity } from '../services/api';

interface Teacher {
  id: string;
  name: string;
  field: string;
  experience: number;
  photo?: string;
  bio: string;
  rating?: number;
}

const Home = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [filteredTeachers, setFilteredTeachers] = useState<Teacher[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'connected'|'disconnected'>('disconnected');
  const [retryCount, setRetryCount] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchTeachers = async () => {
    try {
      // Only show loading indicator on initial load, not on refreshes
      if (!isRefreshing) {
        setIsLoading(true);
      }
      
      // Check connectivity first
      const isConnected = await checkConnectivity();
      setConnectionStatus(isConnected ? 'connected' : 'disconnected');
      
      // Use teacherApi.getAll() to get teachers
      const response = await teacherApi.getAll();
      const data = response.data;
      
      if (!data || !Array.isArray(data) || data.length === 0) {
        throw new Error('No teacher data available');
      }
      
      // Sort teachers by name
      const sortedTeachers = [...data].sort((a, b) => a.name.localeCompare(b.name));
      
      setTeachers(sortedTeachers);
      setFilteredTeachers(sortedTeachers);
      setError(null);
      
      // Reset retry count on successful fetch
      setRetryCount(0);
      
      // Store in localStorage for offline use
      localStorage.setItem('teacherReviewApp_teachers', JSON.stringify(sortedTeachers));
      localStorage.setItem('teachersLastFetched', Date.now().toString());
      
      console.log(`Successfully loaded ${sortedTeachers.length} teachers`);
    } catch (err) {
      console.error('Error fetching teachers:', err);
      
      // Try to load from localStorage as fallback
      const cachedTeachers = localStorage.getItem('teacherReviewApp_teachers');
      if (cachedTeachers) {
        try {
          const parsedTeachers = JSON.parse(cachedTeachers);
          if (parsedTeachers && Array.isArray(parsedTeachers) && parsedTeachers.length > 0) {
            console.log(`Loaded ${parsedTeachers.length} teachers from cache`);
            setTeachers(parsedTeachers);
            setFilteredTeachers(parsedTeachers);
            // Show offline warning but not error when we have cached data
            setError(null);
            return;
          }
        } catch (e) {
          console.error('Error parsing cached teachers:', e);
        }
      }
      
      // Only show error if we couldn't get data from cache either
      setError('Failed to load teachers. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
    
    // Setup socket connection for real-time updates
    socket.on('connect', () => {
      setConnectionStatus('connected');
      console.log('Socket connected');
      // Refresh data when connection is established
      setIsRefreshing(true);
      fetchTeachers();
    });
    
    socket.on('disconnect', () => {
      setConnectionStatus('disconnected');
      console.log('Socket disconnected');
    });
    
    // Setup listeners for data changes
    const cleanup = setupSocketListeners(
      // When teacher data changes
      () => {
        console.log('Teachers updated, refreshing data');
        setIsRefreshing(true);
        fetchTeachers();
      },
      // When reviews change (might affect teacher ratings)
      () => {
        console.log('Reviews updated, refreshing data');
        setIsRefreshing(true);
        fetchTeachers();
      }
    );
    
    // Listen for online/offline events
    const handleOnline = () => {
      console.log('Browser reports online status');
      setIsRefreshing(true);
      fetchTeachers();
    };
    
    const handleOffline = () => {
      console.log('Browser reports offline status');
      setConnectionStatus('disconnected');
    };
    
    // Listen for custom events from our API service
    const handleAppOnline = () => {
      console.log('App is online');
      setConnectionStatus('connected');
    };
    
    const handleAppOffline = () => {
      console.log('App is offline');
      setConnectionStatus('disconnected');
    };
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('app:online', handleAppOnline);
    window.addEventListener('app:offline', handleAppOffline);
    
    // Set up periodic refresh every 5 minutes if the tab is active
    const refreshInterval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        console.log('Performing periodic data refresh');
        setIsRefreshing(true);
        fetchTeachers();
      }
    }, 5 * 60 * 1000); // 5 minutes
    
    return () => {
      cleanup();
      socket.off('connect');
      socket.off('disconnect');
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('app:online', handleAppOnline);
      window.removeEventListener('app:offline', handleAppOffline);
      clearInterval(refreshInterval);
    };
  }, []);
  
  // Handle retry logic when there's an error
  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        console.log(`Retrying data fetch (attempt ${retryCount + 1})`);
        setRetryCount(prev => prev + 1);
        setIsRefreshing(true);
        fetchTeachers();
      }, 3000 * (retryCount + 1)); // Exponential backoff
      
      return () => clearTimeout(timer);
    }
  }, [error, retryCount]);

  const handleSearch = (searchTerm: string) => {
    if (!searchTerm.trim()) {
      setFilteredTeachers(teachers);
      return;
    }
    
    const filtered = teachers.filter(
      teacher => 
        teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        teacher.field.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredTeachers(filtered);
  };

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="animate-pulse text-xl">Loading teachers...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-primary-600 text-white py-6">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold">Teacher Review Platform</h1>
          <p className="mt-2">Anonymously review and rate your teachers</p>
        </div>
      </header>
      
      <main className="container mx-auto px-4 py-8">
        {connectionStatus === 'disconnected' && (
          <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md flex justify-between items-center">
            <p className="text-yellow-700">
              Working in offline mode. Some features may be limited.
            </p>
            <button 
              onClick={() => {
                setIsRefreshing(true);
                fetchTeachers();
              }}
              className="px-3 py-1 bg-yellow-100 hover:bg-yellow-200 text-yellow-800 rounded-md text-sm font-medium"
            >
              Try to reconnect
            </button>
          </div>
        )}
        
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md flex justify-between items-center">
            <p className="text-red-700">{error}</p>
            <button 
              onClick={() => {
                setIsRefreshing(true);
                fetchTeachers();
              }}
              className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-800 rounded-md text-sm font-medium"
            >
              Retry
            </button>
          </div>
        )}
        
        {isRefreshing && (
          <div className="mb-4 p-2 bg-blue-50 border border-blue-200 rounded-md text-center">
            <p className="text-blue-700 text-sm">
              Refreshing data...
            </p>
          </div>
        )}
        
        <div className="mb-8">
          <SearchBar onSearch={handleSearch} />
        </div>
        
        {filteredTeachers.length === 0 ? (
          <div className="text-center py-10">
            <h2 className="text-xl text-gray-600">No teachers found matching your search criteria</h2>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredTeachers.map(teacher => (
              <Link key={teacher.id} to={`/teacher/${teacher.id}`} className="no-underline">
                <TeacherCard teacher={teacher} />
              </Link>
            ))}
          </div>
        )}
      </main>
      
      <footer className="bg-gray-800 text-white py-8">
        <div className="container mx-auto px-4">
          <p className="text-center">&copy; {new Date().getFullYear()} Teacher Review Platform || developed by A.A.Ahmad</p>
          <p className="text-center mt-2">
            <Link to="/admin/login" className="text-gray-300 hover:text-white">Admin Login</Link>
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home; 
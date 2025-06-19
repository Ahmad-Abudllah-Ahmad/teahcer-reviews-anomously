import { Routes, Route } from 'react-router-dom';
import { Suspense, lazy, useEffect, useState } from 'react';

// Lazy load pages for better performance
const Home = lazy(() => import('./pages/Home'));
const TeacherProfile = lazy(() => import('./pages/TeacherProfile'));
const ReviewForm = lazy(() => import('./pages/ReviewForm'));
const Admin = lazy(() => import('./pages/Admin'));
const NotFound = lazy(() => import('./pages/NotFound'));

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Simulate checking if the app is ready
    const checkAppReady = async () => {
      try {
        // Wait a moment to ensure all resources are loaded
        await new Promise(resolve => setTimeout(resolve, 500));
        console.log('App is ready to render');
        setIsLoading(false);
      } catch (err) {
        console.error('Error initializing app:', err);
        setError('Failed to initialize application. Please refresh the page.');
        setIsLoading(false);
      }
    };

    checkAppReady();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-100">
        <div className="text-center p-4 bg-white rounded shadow-md">
          <h2 className="text-xl font-bold mb-2">Loading Teacher Review App...</h2>
          <p>Please wait while we set up the application.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-100">
        <div className="text-center p-4 bg-white rounded shadow-md border-l-4 border-red-500">
          <h2 className="text-xl font-bold mb-2">Error</h2>
          <p className="text-red-600">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <Suspense fallback={
      <div className="flex h-screen w-full items-center justify-center bg-gray-100">
        <div className="text-center p-4 bg-white rounded shadow-md">
          <h2 className="text-xl font-bold mb-2">Loading Content...</h2>
          <p>Please wait while we load the page.</p>
        </div>
      </div>
    }>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/teacher/:id" element={<TeacherProfile />} />
        <Route path="/review/:id" element={<ReviewForm />} />
        <Route path="/admin/*" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default App;

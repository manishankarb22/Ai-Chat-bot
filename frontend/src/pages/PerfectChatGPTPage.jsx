import React, { useState, useEffect } from 'react';
import PerfectChatGPTInterface from '../components/PerfectChatGPTInterface';
import ProfilePage from '../components/ProfilePage';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const PerfectChatGPTPage = () => {
  const [currentView, setCurrentView] = useState('chat'); // 'chat' or 'profile'
  const [screenSize, setScreenSize] = useState('desktop');
  const { user } = useAuth();
  const { isDark } = useTheme();

  // Screen size detection for responsive behavior
  useEffect(() => {
    const detectScreenSize = () => {
      const width = window.innerWidth;
      if (width < 768) {
        setScreenSize('mobile');
      } else if (width < 1024) {
        setScreenSize('tablet');
      } else {
        setScreenSize('desktop');
      }
    };

    // Initial detection
    detectScreenSize();

    // Listen for window resize
    window.addEventListener('resize', detectScreenSize);

    // Cleanup
    return () => window.removeEventListener('resize', detectScreenSize);
  }, []);

  const handleShowProfile = () => {
    setCurrentView('profile');
  };

  const handleBackToChat = () => {
    setCurrentView('chat');
  };

  return (
    <div 
      className={`h-screen w-full overflow-hidden transition-colors duration-200 ${
        isDark ? 'bg-gray-900 text-gray-100' : 'bg-white text-gray-900'
      }`}
      data-screen-size={screenSize}
    >
      {/* View Container - Responsive layout */}
      <div className="h-full w-full flex flex-col">
        {currentView === 'chat' ? (
          <PerfectChatGPTInterface 
            onShowProfile={handleShowProfile} 
            screenSize={screenSize}
          />
        ) : (
          <div className="h-full w-full flex flex-col">
            <ProfilePage 
              onBack={handleBackToChat} 
              screenSize={screenSize}
            />
          </div>
        )}
      </div>
      
      {/* Mobile viewport meta optimization */}
      {screenSize === 'mobile' && (
        <div className="fixed top-0 left-0 w-0 h-0 overflow-hidden pointer-events-none">
          <div style={{ width: '100vw', height: '100vh' }} />
        </div>
      )}
    </div>
  );
};

export default PerfectChatGPTPage;

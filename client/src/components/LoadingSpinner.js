import React from 'react';

function LoadingSpinner({ message = 'Loading...', fullScreen = false }) {
  return (
    <div
      className={
        fullScreen
          ? 'flex flex-col items-center justify-center min-h-screen w-full bg-background text-text'
          : 'flex flex-col items-center justify-center p-8 w-full text-text'
      }
    >
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
      {message && (
        <p className="mt-3 font-ui text-xs font-medium text-text-muted">
          {message}
        </p>
      )}
    </div>
  );
}

export default LoadingSpinner;

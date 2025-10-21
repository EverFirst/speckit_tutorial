'use client';

/**
 * Props for LoadingSpinner component
 */
interface LoadingSpinnerProps {
  /** Size of spinner */
  size?: 'small' | 'medium' | 'large';
  /** Custom CSS class */
  className?: string;
  /** Loading message */
  message?: string;
}

/**
 * Size configuration for spinner
 */
const SIZE_CONFIG = {
  small: {
    spinner: 'w-4 h-4',
    border: 'border-2'
  },
  medium: {
    spinner: 'w-8 h-8',
    border: 'border-4'
  },
  large: {
    spinner: 'w-12 h-12',
    border: 'border-4'
  }
};

/**
 * LoadingSpinner Component
 *
 * Displays an animated loading spinner with optional message
 */
export default function LoadingSpinner({
  size = 'medium',
  className = '',
  message
}: LoadingSpinnerProps) {
  const sizeConfig = SIZE_CONFIG[size];

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      {/* Animated spinner */}
      <div
        className={`
          ${sizeConfig.spinner}
          ${sizeConfig.border}
          border-gray-300
          border-t-blue-600
          rounded-full
          animate-spin
        `}
        role="status"
        aria-label={message || 'Loading'}
      />

      {/* Loading message */}
      {message && (
        <p className="mt-2 text-sm text-gray-600 text-center">
          {message}
        </p>
      )}

      {/* Screen reader only text */}
      <span className="sr-only">
        {message || 'Loading, please wait...'}
      </span>
    </div>
  );
}

/**
 * Inline LoadingSpinner for use within text or smaller spaces
 */
export function InlineLoadingSpinner({ className = '' }: { className?: string }) {
  return (
    <div
      className={`inline-block w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin ${className}`}
      role="status"
      aria-label="Loading"
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
}

/**
 * Full screen loading overlay
 */
export function FullScreenLoader({ message }: { message?: string }) {
  return (
    <div className="fixed inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50">
      <LoadingSpinner size="large" message={message} />
    </div>
  );
}
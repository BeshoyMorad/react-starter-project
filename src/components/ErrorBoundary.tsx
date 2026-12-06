import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ErrorPlaceholder } from '@/components/placeholders/ErrorPlaceholder';

export interface ErrorBoundaryFallbackProps {
  error: Error;
  reset: () => void;
}

export interface ErrorBoundaryProps {
  children?: ReactNode;
  fallbackTitle?: string;
  fallbackDescription?: string;
  retryLabel?: string;
  /** Illustration of the fallback screen. Without it the screen shows no picture. */
  image?: string;
  /** Replaces the built-in fallback screen. */
  fallback?: (props: ErrorBoundaryFallbackProps) => ReactNode;
  logError?: (error: Error, info: ErrorInfo) => void;
  onError?: (data: { error: Error; info: ErrorInfo }) => void;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/** Catches a render error below it and shows a fallback with a retry, instead of a blank page. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Log the error using custom logger if provided
    if (this.props.logError) {
      try {
        this.props.logError(error, info);
      } catch (logErr) {
        // eslint-disable-next-line no-console
        console.error('Error occurred in logError callback:', logErr);
      }
    } else {
      // eslint-disable-next-line no-console
      console.error('[ErrorBoundary Captured Error]:', error, info.componentStack);
    }
    this.props.onError?.({ error, info });
  }

  reset = () => {
    this.setState({ error: null }, () => this.props.onReset?.());
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    const {
      fallback,
      image,
      fallbackTitle = 'Something went wrong',
      fallbackDescription = 'An unexpected error occurred while loading this section.',
      retryLabel = 'Try again',
    } = this.props;

    if (fallback) return fallback({ error, reset: this.reset });

    return (
      <ErrorPlaceholder
        className="bg-bg-surface min-h-screen p-8"
        image={image}
        imageAlt={fallbackTitle}
        title={fallbackTitle}
        description={fallbackDescription}
        buttonLabel={retryLabel}
        buttonAction={this.reset}
      />
    );
  }
}

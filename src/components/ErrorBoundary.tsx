import { Component, useState, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

interface ErrorBoundaryProps {
  children: ReactNode;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error Boundary caught an error:', error, errorInfo);
  }

  private reset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <section role="alert" aria-labelledby="boundary-error-heading">
          <h2 id="boundary-error-heading">Something went wrong</h2>
          <p>The test error was caught by the Error Boundary.</p>
          <button type="button" onClick={this.reset}>
            Try again
          </button>
        </section>
      );
    }

    return this.props.children;
  }
}

function ErrorTriggerChild() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test error triggered');
  }

  return (
    <button type="button" onClick={() => setShouldThrow(true)}>
      Trigger test error
    </button>
  );
}

export default function ErrorBoundaryDemo() {
  return (
    <section aria-labelledby="error-boundary-demo-heading">
      <h2 id="error-boundary-demo-heading">Error Boundary test</h2>
      <ErrorBoundary>
        <ErrorTriggerChild />
      </ErrorBoundary>
    </section>
  );
}

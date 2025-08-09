import React, { Component, ReactNode } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { ErrorInfo } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    // Log error to console in development
    if (__DEV__) {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <ThemedView style={{ flex: 1, padding: 20, justifyContent: 'center' }}>
          <Card variant="elevated" style={{ padding: 20 }}>
            <ThemedText type="title" style={{ textAlign: 'center', marginBottom: 16 }}>
              🚨 Something went wrong
            </ThemedText>

            <ThemedText style={{ textAlign: 'center', marginBottom: 20 }}>
              We encountered an unexpected error. Please try again or contact support if the problem persists.
            </ThemedText>

            {__DEV__ && this.state.error && (
              <ScrollView style={{ maxHeight: 200, marginBottom: 20 }}>
                <Card variant="outlined" style={{ padding: 12, backgroundColor: '#f5f5f5' }}>
                  <Text style={{ fontFamily: 'monospace', fontSize: 12 }}>
                    {this.state.error.toString()}
                    {this.state.errorInfo?.componentStack}
                  </Text>
                </Card>
              </ScrollView>
            )}

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Button
                title="Try Again"
                onPress={this.handleRetry}
                variant="default"
                style={{ flex: 1 }}
              />

              <Button
                title="Report Issue"
                onPress={() => {
                  // In a real app, you might want to send error reports to a service
                  console.log('Report issue clicked', {
                    error: this.state.error?.message,
                    stack: this.state.error?.stack,
                  });
                }}
                variant="outline"
                style={{ flex: 1 }}
              />
            </View>
          </Card>
        </ThemedView>
      );
    }

    return this.props.children;
  }
}

// Hook version for functional components
export const useErrorHandler = () => {
  const [error, setError] = React.useState<Error | null>(null);

  const resetError = () => setError(null);

  const captureError = (error: Error) => {
    if (__DEV__) {
      console.error('Error captured:', error);
    }
    setError(error);
  };

  React.useEffect(() => {
    if (error) {
      throw error;
    }
  }, [error]);

  return { captureError, resetError };
};
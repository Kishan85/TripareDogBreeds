import React, {Component, type ErrorInfo, type ReactNode} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';

type Props = {
  children: ReactNode;
  label?: string;
};

type State = {
  hasError: boolean;
  message: string;
  retryKey: number;
};

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
    retryKey: 0,
  };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      message: error.message || 'Something went wrong',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(`[ErrorBoundary:${this.props.label ?? 'app'}]`, error, info);
  }

  private handleRetry = () => {
    this.setState(state => ({
      hasError: false,
      message: '',
      retryKey: state.retryKey + 1,
    }));
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>Error</Text>
          <Text style={styles.body}>{this.state.message}</Text>
          <Pressable onPress={this.handleRetry}>
            <Text style={styles.link}>Try again</Text>
          </Pressable>
        </View>
      );
    }

    return (
      <View key={this.state.retryKey} style={styles.fill}>
        {this.props.children}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  fill: {flex: 1},
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  body: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  link: {
    color: '#007AFF',
    fontSize: 16,
  },
});


import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Button } from '../ui/Button';
import { ThemeProvider } from '../ThemeProvider';

const MockThemeProvider = ({ children }) => (
  <ThemeProvider>{children}</ThemeProvider>
);

describe('Button Component', () => {
  it('renders with default props', () => {
    const { getByText } = render(
      <MockThemeProvider>
        <Button title="Test Button" onPress={() => {}} />
      </MockThemeProvider>
    );
    
    expect(getByText('Test Button')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <MockThemeProvider>
        <Button title="Test Button" onPress={onPress} />
      </MockThemeProvider>
    );
    
    fireEvent.press(getByText('Test Button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('shows loading state correctly', () => {
    const { getByTestId } = render(
      <MockThemeProvider>
        <Button title="Test Button" onPress={() => {}} loading={true} />
      </MockThemeProvider>
    );
    
    expect(getByTestId('loading-indicator')).toBeTruthy();
  });

  it('disables button when disabled prop is true', () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <MockThemeProvider>
        <Button title="Test Button" onPress={onPress} disabled={true} />
      </MockThemeProvider>
    );
    
    fireEvent.press(getByText('Test Button'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('renders different variants correctly', () => {
    const variants = ['default', 'outline', 'ghost'];
    
    variants.forEach(variant => {
      const { getByText } = render(
        <MockThemeProvider>
          <Button title={`${variant} Button`} onPress={() => {}} variant={variant} />
        </MockThemeProvider>
      );
      
      expect(getByText(`${variant} Button`)).toBeTruthy();
    });
  });

  it('renders with icon when provided', () => {
    const { getByText } = render(
      <MockThemeProvider>
        <Button 
          title="Icon Button" 
          onPress={() => {}} 
          icon={<span>🚀</span>}
        />
      </MockThemeProvider>
    );
    
    expect(getByText('Icon Button')).toBeTruthy();
    expect(getByText('🚀')).toBeTruthy();
  });
});

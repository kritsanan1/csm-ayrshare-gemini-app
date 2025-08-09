import React from 'react';
import { TouchableOpacity, ActivityIndicator, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/components/ThemeProvider';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  disabled?: boolean;
  gradient?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  gradient = false,
  icon,
  style,
  textStyle,
}) => {
  const { colors } = useTheme();

  const handlePress = () => {
    if (!disabled && !loading) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  const getButtonStyle = () => {
    const baseStyle = [styles.button, styles[size]];

    switch (variant) {
      case 'primary':
        return [...baseStyle, { 
          backgroundColor: colors.primary,
          borderWidth: 0,
        }];
      case 'secondary':
        return [...baseStyle, { 
          backgroundColor: colors.secondary,
          borderWidth: 0,
        }];
      case 'outline':
        return [...baseStyle, { 
          backgroundColor: 'transparent', 
          borderWidth: 2, 
          borderColor: colors.primary 
        }];
      case 'ghost':
        return [...baseStyle, { 
          backgroundColor: colors.highlight,
          borderWidth: 0,
        }];
      case 'danger':
        return [...baseStyle, { 
          backgroundColor: colors.danger,
          borderWidth: 0,
        }];
      default:
        return [...baseStyle, { backgroundColor: colors.primary }];
    }
  };

  const getTextColor = () => {
    switch (variant) {
      case 'outline':
      case 'ghost':
        return colors.primary;
      default:
        return colors.surface;
    }
  };

  const buttonContent = (
    <TouchableOpacity
      style={[
        ...getButtonStyle(),
        disabled && styles.disabled,
        style,
      ]}
      onPress={handlePress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} size="small" />
      ) : (
        <>
          {icon && <>{icon}</>}
          <ThemedText
            style={[
              styles.text,
              { color: getTextColor() },
              icon && styles.textWithIcon,
              textStyle,
            ]}
          >
            {title}
          </ThemedText>
        </>
      )}
    </TouchableOpacity>
  );

  if (gradient && variant === 'primary' && !disabled) {
    return (
      <LinearGradient
        colors={colors.gradient}
        style={[
          ...getButtonStyle(),
          { borderWidth: 0 },
          style,
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <TouchableOpacity
          style={styles.gradientButton}
          onPress={handlePress}
          disabled={disabled || loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <>
              {icon && <>{icon}</>}
              <ThemedText
                style={[
                  styles.text,
                  { color: 'white' },
                  icon && styles.textWithIcon,
                  textStyle,
                ]}
              >
                {title}
              </ThemedText>
            </>
          )}
        </TouchableOpacity>
      </LinearGradient>
    );
  }

  return buttonContent;
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1), 0 2px 6px rgba(0, 0, 0, 0.05)',
    elevation: 4,
  },
  small: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    minHeight: 40,
  },
  medium: {
    paddingVertical: 14,
    paddingHorizontal: 28,
    minHeight: 52,
  },
  large: {
    paddingVertical: 18,
    paddingHorizontal: 36,
    minHeight: 60,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  textWithIcon: {
    marginLeft: 10,
  },
  gradientButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { ThemeColors } from '../theme/colors';
import spacing from '../theme/spacing';
import typography from '../theme/typography';

type CustomButtonProps = {
  title?: string;
  text?: string;
  onPress: () => void;
  colors: ThemeColors;
  backgroundColor?: string;
  style?: ViewStyle | ViewStyle[];
  textStyle?: TextStyle | TextStyle[];
  disabled?: boolean; // ✅ ADD THIS
  children?: React.ReactNode;
};

const CustomButton: React.FC<CustomButtonProps> = ({
  title,
  text,
  onPress,
  colors,
  backgroundColor,
  style,
  textStyle,
  disabled = false,
  children,
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: disabled
            ? colors.border // light color when disabled
            : backgroundColor || colors.primary,
          opacity: disabled ? 0.6 : 1,
        },
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.85}
      disabled={disabled} // ✅ REAL DISABLE
    >
      <Text
        style={[
          styles.buttonText,
          { color: colors.textLight },
          textStyle,
        ]}
      >
        {text || title}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    width: '100%',
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: spacing.small,
  },
  buttonText: {
    fontSize: typography.buttonText,
    fontWeight: 'bold',
  },
});

export default CustomButton;

import React, { useState } from 'react';
import { StyleSheet, TextInput, TextInputProps, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { ThemeColors } from '../theme/colors';
import spacing from '../theme/spacing';

// ✅ Updated props: numeric & multiline added
interface InputFieldProps extends TextInputProps {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  colors: ThemeColors; // theme colors from parent
  numeric?: boolean;   // optional, for number input
  multiline?: boolean; // optional, for multi-line input
}

const InputField: React.FC<InputFieldProps> = ({
  secureTextEntry,
  colors,
  numeric = false,    // default false
  multiline = false,  // default false
  ...props
}) => {
  const [isSecure, setIsSecure] = useState(secureTextEntry || false);

  return (
    <View style={styles.container}>
      <TextInput
        style={[
          styles.input,
          {
            borderColor: colors.primary,
            backgroundColor: colors.inputBackground,
            color: colors.text,
          },
        ]}
        secureTextEntry={isSecure}
        placeholderTextColor={colors.placeholder}
        keyboardType={numeric ? 'number-pad' : 'default'} // ✅ handle numeric
        multiline={multiline} // ✅ handle multiline
        {...props}
      />
      {secureTextEntry && (
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => setIsSecure(prev => !prev)}
        >
          <Ionicons
            name={isSecure ? 'eye-off' : 'eye'}
            size={22}
            color={colors.secondary}
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.medium,
    position: 'relative',
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    fontSize: 16,
  },
  iconButton: {
    position: 'absolute',
    right: 15,
    top: 14,
  },
});

export default InputField;

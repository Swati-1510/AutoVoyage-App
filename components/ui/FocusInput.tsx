/**
 * FocusInput — A TextInput wrapper that shows a gold focus ring when active.
 * Drop-in replacement for <View style={inputWrapper}><TextInput .../></View>
 */
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  StyleProp,
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";

interface FocusInputProps extends TextInputProps {
  /** Feather icon name shown on the left (optional) */
  icon?: React.ComponentProps<typeof Feather>["name"];
  /** Extra style for the wrapper View */
  wrapperStyle?: StyleProp<ViewStyle>;
  /** Right-side element (e.g. show/hide password icon) */
  rightElement?: React.ReactNode;
}

export const FocusInput: React.FC<FocusInputProps> = ({
  icon,
  wrapperStyle,
  rightElement,
  onFocus,
  onBlur,
  style,
  ...rest
}) => {
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={[
        styles.wrapper,
        wrapperStyle,
        focused && styles.wrapperFocused,
      ]}
    >
      {icon && (
        <Feather
          name={icon}
          size={18}
          color={focused ? "#C5A24D" : "#A0A0A0"}
          style={styles.icon}
        />
      )}
      <TextInput
        style={[styles.input, style]}
        placeholderTextColor="#A0A0A0"
        selectionColor="#C5A24D"
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        {...rest}
      />
      {rightElement}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F7F5F0",
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 54,
    borderWidth: 1.5,
    borderColor: "#E8E0D0",
    marginBottom: 4,
  },
  wrapperFocused: {
    borderColor: "#C5A24D",
    backgroundColor: "#FFFDF7",
    // NO elevation/shadow — changing elevation triggers Android re-measure → input blur
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: "100%",
    fontSize: 15,
    color: "#1A1209",
  },
});

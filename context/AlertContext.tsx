import React, { createContext, ReactNode, useContext, useState } from "react";
import {
  Dimensions,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import theme from "../constants/theme";

export type AlertButton = {
  text?: string;
  onPress?: () => void;
  style?: "default" | "cancel" | "destructive";
};

type AlertOptions = {
  title: string;
  message?: string;
  buttons?: AlertButton[];
};

type AlertContextType = {
  showAlert: (title: string, message?: string, buttons?: AlertButton[]) => void;
};

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const useCustomAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error("useCustomAlert must be used within an AlertProvider");
  }
  return context;
};

export const AlertProvider = ({ children }: { children: ReactNode }) => {
  const [visible, setVisible] = useState(false);
  const [alertConfig, setAlertConfig] = useState<AlertOptions | null>(null);

  const showAlert = (
    title: string,
    message?: string,
    buttons?: AlertButton[],
  ) => {
    setAlertConfig({ title, message, buttons });
    setVisible(true);
  };

  const hideAlert = () => {
    setVisible(false);
    // Don't clear config immediately so it doesn't blink out before fading
    setTimeout(() => setAlertConfig(null), 300);
  };

  const handleButtonPress = (onPress?: () => void) => {
    hideAlert();
    if (onPress) {
      // Execute the callback after fading out
      setTimeout(() => onPress(), 300);
    }
  };

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}
      <Modal visible={visible} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.dialog}>
            {alertConfig?.title ? (
              <Text style={styles.title}>{alertConfig.title}</Text>
            ) : null}
            {alertConfig?.message ? (
              <Text style={styles.message}>{alertConfig.message}</Text>
            ) : null}

            <View style={styles.buttonContainer}>
              {alertConfig?.buttons && alertConfig.buttons.length > 0 ? (
                alertConfig.buttons.map((btn, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.button,
                      {
                        flex: alertConfig.buttons!.length > 2 ? 0 : 1,
                        width:
                          alertConfig.buttons!.length > 2 ? "100%" : "auto",
                      },
                      btn.style === "destructive"
                        ? styles.destructiveButton
                        : {},
                      btn.style === "cancel" ? styles.cancelButton : {},
                    ]}
                    onPress={() => handleButtonPress(btn.onPress)}
                  >
                    <Text
                      style={[
                        styles.buttonText,
                        btn.style === "destructive"
                          ? styles.destructiveText
                          : {},
                        btn.style === "cancel" ? styles.cancelText : {},
                      ]}
                    >
                      {btn.text || "OK"}
                    </Text>
                  </TouchableOpacity>
                ))
              ) : (
                <TouchableOpacity
                  style={styles.button}
                  onPress={() => handleButtonPress()}
                >
                  <Text style={styles.buttonText}>OK</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </AlertContext.Provider>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  dialog: {
    width: Dimensions.get("window").width * 0.85,
    backgroundColor: theme.colors.background || "#FFF",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    shadowColor: theme.colors.primaryGold,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  title: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 22,
    color: theme.colors.textDark,
    marginBottom: 12,
    textAlign: "center",
  },
  message: {
    fontSize: 15,
    color: theme.colors.textGray,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 22,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "center",
    width: "100%",
    flexWrap: "wrap",
    gap: 12,
  },
  button: {
    backgroundColor: theme.colors.primaryGold,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButton: {
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  destructiveButton: {
    backgroundColor: "#EF4444",
  },
  buttonText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 14,
    letterSpacing: 1,
  },
  cancelText: {
    color: theme.colors.textGray,
  },
  destructiveText: {
    color: "#FFF",
  },
});

import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { useRouter } from "expo-router";
import { arrayUnion, doc, onSnapshot, updateDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import theme from "../constants/theme";
import { useCustomAlert } from "../context/AlertContext";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase/config";

// --- CONFIGURATION ---
const CLOUDINARY_CLOUD_NAME = "dyb0soujc";
const CLOUDINARY_UPLOAD_PRESET = "autovoyage_preset";

// --- SAFE IMPORTS (FIXED FOR NEW EXPO VERSIONS) ---
let FileSystem: any = null;
let IntentLauncher: any = null;
let Sharing: any = null;

try {
  // FIX: We try 'expo-file-system/legacy' first because your version requires it.
  // If that fails (older versions), we fall back to 'expo-file-system'.
  try {
    FileSystem = require("expo-file-system/legacy");
  } catch (e) {
    FileSystem = require("expo-file-system");
  }

  IntentLauncher = require("expo-intent-launcher");
  Sharing = require("expo-sharing");
} catch (e) {
  console.log("Native modules issue:", e);
}

interface VaultDocument {
  id: string;
  name: string;
  url: string;
  type: string;
  date: string;
  size?: number;
}

const DocumentVaultScreen = () => {
  const router = useRouter();
  const { user } = useAuth();
  const { showAlert } = useCustomAlert();
  const [uploading, setUploading] = useState(false);
  const [documents, setDocuments] = useState<VaultDocument[]>([]);

  useEffect(() => {
    if (!user) return;
    const userDocRef = doc(db, "users", user.uid);
    const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setDocuments(data.documents || []);
      }
    });
    return () => unsubscribe();
  }, [user]);

  const pickAndUploadDocument = async () => {
    let result = await DocumentPicker.getDocumentAsync({
      type: "*/*",
      copyToCacheDirectory: true,
    });

    if (result.canceled) return;
    const file = result.assets[0];

    if (!user) return;
    setUploading(true);

    try {
      // 1. ALWAYS use the 'auto' endpoint.
      const uploadUrl = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/auto/upload`;

      // 2. Create the simplest possible Form Data
      const formData = new FormData();

      const filePayload: any = {
        uri: file.uri,
        type: file.mimeType || "application/octet-stream",
        name: file.name,
      };

      formData.append("file", filePayload);
      formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
      // NO other parameters. We trust the preset completely.

      console.log(`Uploading with preset '${CLOUDINARY_UPLOAD_PRESET}'...`);

      // 3. Upload
      const response = await fetch(uploadUrl, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("Cloudinary Error:", data);
        throw new Error(data.error?.message || "Upload failed.");
      }

      const downloadUrl = data.secure_url;
      console.log("Upload Success! URL:", downloadUrl);

      // 4. Save to Firestore
      await updateDoc(doc(db, "users", user.uid), {
        documents: arrayUnion({
          id: Date.now().toString(),
          name: file.name,
          url: downloadUrl,
          type: file.mimeType || "application/octet-stream",
          size: file.size,
          date: new Date().toLocaleDateString(),
        }),
      });

      showAlert("Success", "File uploaded successfully!");
    } catch (e: any) {
      console.error(e);
      showAlert("Upload Failed", e.message);
    } finally {
      setUploading(false);
    }
  };
  // --- THE SMART OPEN LOGIC ---
  // This is the new, smarter openDocument function
  const openDocument = async (item: VaultDocument) => {
    try {
      if (!item || !item.url) return;

      // 1. Determine a safe directory
      const dir = FileSystem.cacheDirectory || FileSystem.documentDirectory;
      if (!dir) throw new Error("Storage directory not available.");

      // 2. Define Local Path (Clean the filename)
      const cleanName = item.name.replace(/[^a-zA-Z0-9.]/g, "_");
      const localUri = dir + cleanName;

      console.log(`Downloading to: ${localUri}`);
      const downloadResult = await FileSystem.downloadAsync(item.url, localUri);

      if (downloadResult.status !== 200) {
        throw new Error("Download failed with status " + downloadResult.status);
      }

      // 3. Open with the CORRECT MIME TYPE from our database
      if (Platform.OS === "android") {
        const contentUri = await FileSystem.getContentUriAsync(
          downloadResult.uri,
        );

        console.log(`Opening with type: ${item.type}`); // Log to see what we're sending

        await IntentLauncher.startActivityAsync("android.intent.action.VIEW", {
          data: contentUri,
          flags: 1, // FLAG_GRANT_READ_URI_PERMISSION
          type: item.type || "*/*", // Use the saved MIME type, or a generic fallback
        });
      } else {
        // iOS Sharing handles types automatically
        await Sharing.shareAsync(downloadResult.uri);
      }
    } catch (e: any) {
      console.error(e);
      showAlert("Error", "Could not open document: " + e.message);
    }
  };

  const renderDoc = ({ item }: { item: VaultDocument }) => {
    const isPdf =
      item.type?.includes("pdf") || item.name.toLowerCase().endsWith(".pdf");
    const iconName = isPdf ? "file-pdf-box" : "image";
    const iconColor = isPdf ? "#E53935" : theme.colors.primaryGold;

    return (
      <TouchableOpacity
        style={styles.docCard}
        onPress={() => openDocument(item)}
      >
        <View style={styles.docIcon}>
          <MaterialCommunityIcons name={iconName} size={28} color={iconColor} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.docName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.docDate}>
            {item.date} •{" "}
            {item.size ? (item.size / 1024).toFixed(0) + " KB" : ""}
          </Text>
        </View>
        <Feather name="eye" size={20} color={theme.colors.textGray} />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-left" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.title}>Document Vault</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.banner}>
        <Feather name="shield" size={40} color="white" />
        <View style={{ marginLeft: 15, flex: 1 }}>
          <Text style={styles.bannerText}>Secure Storage</Text>
          <Text style={styles.bannerSubText}>
            Upload Passports, Visas & IDs (PDF/Img)
          </Text>
        </View>
      </View>

      <FlatList
        data={documents}
        renderItem={renderDoc}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather name="folder" size={50} color="#E0E0E0" />
            <Text style={styles.emptyText}>No documents uploaded yet.</Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={pickAndUploadDocument}
        disabled={uploading}
      >
        {uploading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Feather name="plus" size={24} color="white" />
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FDFCF9" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
  },
  title: { fontSize: 20, fontFamily: "PlayfairDisplay_700Bold" },
  banner: {
    backgroundColor: "#365314",
    margin: 20,
    padding: 20,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
  },
  bannerText: { color: "white", fontWeight: "bold", fontSize: 16 },
  bannerSubText: { color: "#E0E0E0", fontSize: 12, marginTop: 4 },
  docCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  docIcon: {
    backgroundColor: "#F5F5F5",
    padding: 10,
    borderRadius: 10,
    marginRight: 15,
  },
  docName: { fontWeight: "bold", fontSize: 16, color: "#333" },
  docDate: { color: "gray", fontSize: 12, marginTop: 2 },
  emptyContainer: { alignItems: "center", marginTop: 50 },
  emptyText: { textAlign: "center", color: "gray", marginTop: 10 },
  fab: {
    position: "absolute",
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#C5A24D",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
  },
});

export default DocumentVaultScreen;

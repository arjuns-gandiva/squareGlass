import { Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system";
import { GoogleSignin } from "@react-native-google-signin/google-signin";

export function useSyncFromDrive({
  user,
  localDbPath,
  setLastSync,
}: {
  user: any;
  localDbPath: string;
  setLastSync: (v: string) => void;
}) {
  return async () => {
    if (!user) {
      Alert.alert("Login Required", "Please sign in with Google to sync.");
      return;
    }
    try {
      const fileId = await AsyncStorage.getItem("driveFileId");
      if (!fileId) {
        Alert.alert("No Backup", "No backup found on Google Drive.");
        return;
      }
      const tokens = await GoogleSignin.getTokens();
      const accessToken = tokens.accessToken;
      const res = await fetch(
        `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (!res.ok) {
        throw new Error("Failed to download file from Google Drive");
      }
      const arrayBuffer = await res.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    const binaryString = String.fromCharCode(...uint8Array);
    const base64String = btoa(binaryString);
    await FileSystem.writeAsStringAsync(
    localDbPath,
    base64String,
    { encoding: FileSystem.EncodingType.Base64 }
    );
      Alert.alert("Restore", "Database restored from Google Drive!");
      const now = new Date().toISOString();
      await AsyncStorage.setItem("lastSync", now);
      setLastSync(now);
      console.log("Restore successful.");
    } catch (e) {
      console.error("Restore Error:", e);
      Alert.alert("Restore Error", "Failed to restore data.");
    }
  };
}
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  AppState,
  Button,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import SyncNowButton from "../../components/sync/SyncNowButton";
import LastSyncDisplay from "../../components/sync/LastSyncDisplay";
import BackupIntervalSelector, {
  BackupOption,
} from "../../components/sync/BackupIntervalSelector";
import { styles } from "../../components/sync/styles";
import { registerBackgroundTask } from "../../components/sync/BackgroundTask";
import GoogleLogin from "../../components/auth/GoogleLogin";
import * as FileSystem from "expo-file-system";
import { useUser } from "../../components/auth/UserContext";
import { uploadToGoogleDrive } from "../../components/sync/uploadToGoogleDrive";
import { useSyncFromDrive } from "../../hooks/useSyncFromDrive";
import { useSyncContext } from "../../components/sync/SyncProvider";

const DEFAULT_OPTION: BackupOption = { type: "hours", amount: 1 };
const LOCAL_DB_PATH = FileSystem.documentDirectory + "mydb.sqlite";
const DRIVE_FILE_NAME = "mydb.sqlite";
const DB_MIME_TYPE = "application/x-sqlite3";

export default function SyncPage() {
  const { user } = useUser();
  const [loading, setLoading] = useState(true);

  // Use global sync context for settings
  const {
    option,
    setOption,
    lastSync,
    setLastSync,
    syncEnabled,
    setSyncEnabled,
  } = useSyncContext();

  // Custom hook for "Sync from Drive"
  const handleSyncFromDrive = useSyncFromDrive({
    user,
    localDbPath: LOCAL_DB_PATH,
    setLastSync,
  });

  // Create a test file if it doesn't exist (for demo/dev)
  useEffect(() => {
    (async () => {
      const fileInfo = await FileSystem.getInfoAsync(LOCAL_DB_PATH);
      if (!fileInfo.exists) {
        await FileSystem.writeAsStringAsync(
          LOCAL_DB_PATH,
          "test sqlite content"
        );
        console.log("Test DB file created at:", LOCAL_DB_PATH);
      }
    })();
  }, []);

  useEffect(() => {
    console.log("Registering background task...");
    registerBackgroundTask();
  }, []);

  useEffect(() => {
    setLoading(false);
  }, []);

  // Catch up missed syncs on app resume
  useEffect(() => {
    const appState = { current: AppState.currentState };
    const handleAppStateChange = async (nextAppState: string) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        // App has come to foreground
        const lastSyncStr = await AsyncStorage.getItem("lastSync");
        const lastSyncTime = lastSyncStr ? new Date(lastSyncStr).getTime() : 0;
        const now = Date.now();
        const intervalMs = getIntervalMs(option);
        if (now - lastSyncTime > intervalMs) {
          // Missed a sync, run it now
          if (user && syncEnabled) {
            const fileInfo = await FileSystem.getInfoAsync(LOCAL_DB_PATH);
            if (fileInfo.exists) {
              await uploadToGoogleDrive(
                user,
                LOCAL_DB_PATH,
                DRIVE_FILE_NAME,
                DB_MIME_TYPE
              );
              await AsyncStorage.setItem("lastSync", new Date().toISOString());
              setLastSync(new Date().toISOString());
              console.log("Foreground catch-up sync triggered!");
            }
          }
        }
      }
      appState.current = nextAppState;
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange
    );
    return () => subscription.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, option, syncEnabled]);

  // Manual sync
  const handleSyncNow = async () => {
    if (!user) {
      Alert.alert("Login Required", "Please sign in with Google to sync.");
      console.log("Sync aborted: user not logged in.");
      return;
    }
    try {
      // Check if file exists before upload
      const fileInfo = await FileSystem.getInfoAsync(LOCAL_DB_PATH);
      if (!fileInfo.exists) {
        Alert.alert(
          "File Not Found",
          `No file found at:\n${LOCAL_DB_PATH}\n\nCreate or copy your database file here before syncing.`
        );
        console.error("Local file does not exist:", LOCAL_DB_PATH);
        return;
      }

      console.log("Starting upload to Google Drive...");
      await uploadToGoogleDrive(
        user,
        LOCAL_DB_PATH,
        DRIVE_FILE_NAME,
        DB_MIME_TYPE
      );
      const now = new Date().toISOString();
      await AsyncStorage.setItem("lastSync", now);
      setLastSync(now);
      console.log("Sync successful.");
    } catch (e) {
      console.error("Sync Error:", e);
      Alert.alert("Sync Error", "Failed to sync data.");
    }
  };

  if (loading) {
    console.log("Loading...");
    return <ActivityIndicator style={{ flex: 1 }} />;
  }

  return (
    <View style={styles.container}>
      <GoogleLogin />
      <Text style={styles.title}>🔄 Sync Settings</Text>
      <Button
        title={syncEnabled ? "Disable Sync" : "Enable Sync"}
        onPress={() => setSyncEnabled((v) => !v)}
      />
      <SyncNowButton onSync={handleSyncNow} disabled={!syncEnabled} />
      <Button title="Sync From Drive" onPress={handleSyncFromDrive} />
      <LastSyncDisplay lastSync={lastSync} />
      <BackupIntervalSelector option={option} setOption={setOption} />
      <Text style={styles.info}>
        Sync will run {describeOption(option)}, even if the app is closed.
      </Text>
    </View>
  );
}

function getIntervalMs(opt: BackupOption) {
  if (opt.type === "minutes") return opt.amount * 60 * 1000;
  if (opt.type === "hours") return opt.amount * 60 * 60 * 1000;
  if (opt.type === "days") return opt.amount * 24 * 60 * 60 * 1000;
  return 60 * 60 * 1000; // fallback 1 hour
}

function describeOption(opt: BackupOption) {
  if (opt.type === "minutes") return `every ${opt.amount} minutes`;
  if (opt.type === "hours") return `every ${opt.amount} hours`;
  if (opt.type === "days") return `every ${opt.amount} days`;
  if (opt.type === "time") {
    const h = opt.hour % 12 || 12;
    const ampm = opt.hour < 12 ? "AM" : "PM";
    return `at ${h}:${opt.minute.toString().padStart(2, "0")} ${ampm}`;
  }
  return "";
}

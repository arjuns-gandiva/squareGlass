import React, { createContext, useContext, useCallback } from "react";
import { useSyncSettings } from "../../hooks/useSyncSettings";
import { useSyncInterval } from "../../hooks/useSyncInterval";
import { useUser } from "../auth/UserContext";
import { uploadToGoogleDrive } from "./uploadToGoogleDrive";
import * as FileSystem from "expo-file-system";
import AsyncStorage from "@react-native-async-storage/async-storage";

const LOCAL_DB_PATH = FileSystem.documentDirectory + "mydb.sqlite";
const DRIVE_FILE_NAME = "mydb.sqlite";
const DB_MIME_TYPE = "application/x-sqlite3";

const SyncContext = createContext<ReturnType<typeof useSyncSettings> | null>(
  null
);

export function SyncProvider({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  const syncSettings = useSyncSettings({ type: "hours", amount: 1 });

  // Global sync function
  const handleSyncNow = useCallback(async () => {
    if (!user) return;
    try {
      const fileInfo = await FileSystem.getInfoAsync(LOCAL_DB_PATH);
      if (!fileInfo.exists) return;
      await uploadToGoogleDrive(
        user,
        LOCAL_DB_PATH,
        DRIVE_FILE_NAME,
        DB_MIME_TYPE
      );
      const now = new Date().toISOString();
      await AsyncStorage.setItem("lastSync", now);
      syncSettings.setLastSync(now);
      console.log("Global sync successful.");
    } catch (e) {
      console.error("Global Sync Error:", e);
    }
  }, [user, syncSettings]);

  // App-wide interval
  useSyncInterval({
    user,
    option: syncSettings.option,
    syncEnabled: syncSettings.syncEnabled,
    onSync: handleSyncNow,
  });

  return (
    <SyncContext.Provider value={syncSettings}>{children}</SyncContext.Provider>
  );
}

export function useSyncContext() {
  const ctx = useContext(SyncContext);
  if (!ctx) throw new Error("useSyncContext must be used within SyncProvider");
  return ctx;
}

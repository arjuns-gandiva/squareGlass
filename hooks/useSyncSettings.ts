import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BackupOption } from "../components/sync/BackupIntervalSelector";

export function useSyncSettings(defaultOption: BackupOption) {
  const [option, setOption] = useState<BackupOption>(defaultOption);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [syncEnabled, setSyncEnabled] = useState(true);

  useEffect(() => {
    (async () => {
      const savedSync = await AsyncStorage.getItem("lastSync");
      const savedOption = await AsyncStorage.getItem("backupInterval");
      const enabled = await AsyncStorage.getItem("syncEnabled");
      if (savedSync) setLastSync(savedSync);
      if (savedOption) setOption(JSON.parse(savedOption));
      if (enabled === "0") setSyncEnabled(false);
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem("backupInterval", JSON.stringify(option));
    // Optional: log for debugging
    console.log("Persisted backup interval:", option);
  }, [option]);

  useEffect(() => {
    AsyncStorage.setItem("syncEnabled", syncEnabled ? "1" : "0");
  }, [syncEnabled]);

  return { option, setOption, lastSync, setLastSync, syncEnabled, setSyncEnabled };
}
import * as BackgroundTask from "expo-background-task";
import * as TaskManager from "expo-task-manager";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system";
import { uploadToGoogleDrive } from "./uploadToGoogleDrive";

const TASK_NAME = "background-sync-task";
const LOCAL_DB_PATH = FileSystem.documentDirectory + "mydb.sqlite";
const DRIVE_FILE_NAME = "mydb.sqlite";
const DB_MIME_TYPE = "application/x-sqlite3";

// Define the task at the top level!
TaskManager.defineTask(TASK_NAME, async () => {
  try {
    console.log("BackgroundTask: Triggered!");
    const userJson = await AsyncStorage.getItem("googleUser");
    const user = userJson ? JSON.parse(userJson) : null;
    if (!user) {
      console.log("BackgroundTask: No user found in AsyncStorage.");
      return;
    }

    const fileInfo = await FileSystem.getInfoAsync(LOCAL_DB_PATH);
    if (!fileInfo.exists) {
      console.log("BackgroundTask: Local DB file not found:", LOCAL_DB_PATH);
      return;
    }

    await uploadToGoogleDrive(user, LOCAL_DB_PATH, DRIVE_FILE_NAME, DB_MIME_TYPE);
    const now = new Date().toISOString();
    await AsyncStorage.setItem("lastSync", now);
    console.log("BackgroundTask: Sync successful at", now);
  } catch (e) {
    console.error("BackgroundTask error:", e);
  }
});
export async function registerBackgroundTask() {
  console.log("registerBackgroundTask called");
  try {
    await BackgroundTask.registerTaskAsync(TASK_NAME, {
      minimumInterval: 60,
    });
    console.log("BackgroundTask: Registered with 1 minute interval.");
  } catch (e) {
    console.error("BackgroundTask: Registration failed", e);
  }
}
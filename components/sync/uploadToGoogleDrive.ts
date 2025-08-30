import * as FileSystem from "expo-file-system";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Uploads a local file to Google Drive.
 * If a file was previously uploaded, updates that file instead of creating a new one.
 * Stores the file ID in AsyncStorage under "driveFileId".
 * @param user Google user object
 * @param localFilePath Full local path to the file (e.g. FileSystem.documentDirectory + "mydb.sqlite")
 * @param driveFileName Name to use in Google Drive (e.g. "mydb.sqlite")
 * @param mimeType MIME type (e.g. "application/x-sqlite3")
 */
export async function uploadToGoogleDrive(
  user: any,
  localFilePath: string,
  driveFileName: string,
  mimeType: string
) {
  try {
    // Check if file exists locally
    const fileInfo = await FileSystem.getInfoAsync(localFilePath);
    if (!fileInfo.exists) {
      console.error("Local file does not exist:", localFilePath);
      throw new Error("Local file does not exist: " + localFilePath);
    }
    console.log("Local file found:", localFilePath);

    const tokens = await GoogleSignin.getTokens();
    const accessToken = tokens.accessToken;
    if (!accessToken) throw new Error("No access token");

    // Read file as base64
    const fileBase64 = await FileSystem.readAsStringAsync(localFilePath, { encoding: FileSystem.EncodingType.Base64 });
    console.log("Read file as base64, length:", fileBase64.length);

    // Try to get the last uploaded file ID
    let fileId = await AsyncStorage.getItem("driveFileId");

    if (fileId) {
      // Update existing file with PATCH
      const updateUrl = `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`;
      const updateRes = await fetch(updateUrl, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": mimeType,
          "Content-Transfer-Encoding": "base64",
        },
        body: fileBase64,
      });

      if (!updateRes.ok) {
        const errorText = await updateRes.text();
        console.error("Google Drive update error:", errorText);
        // If file not found (maybe deleted), fallback to create new
        if (updateRes.status === 404) {
          fileId = null;
        } else {
          throw new Error("Failed to update file on Google Drive");
        }
      } else {
        const result = await updateRes.json();
        console.log("Google Drive update success:", result);
        await AsyncStorage.setItem("driveFileId", result.id);
        return result;
      }
    }

    // If no fileId or update failed, create new file
    const metadata = {
      name: driveFileName,
      mimeType: mimeType,
    };

    const boundary = "foo_bar_baz";
    const body =
      `--${boundary}\r\n` +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      JSON.stringify(metadata) + '\r\n' +
      `--${boundary}\r\n` +
      `Content-Type: ${mimeType}\r\n` +
      "Content-Transfer-Encoding: base64\r\n\r\n" +
      fileBase64 + '\r\n' +
      `--${boundary}--`;

    const res = await fetch(
      "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": `multipart/related; boundary=${boundary}`,
        },
        body: body,
      }
    );

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Google Drive upload error:", errorText);
      throw new Error("Failed to upload to Google Drive");
    }

    const result = await res.json();
    console.log("Google Drive upload success:", result);
    if (result.id) {
      await AsyncStorage.setItem("driveFileId", result.id);
    }
    return result;
  } catch (err) {
    console.error("uploadToGoogleDrive error:", err);
  }
}
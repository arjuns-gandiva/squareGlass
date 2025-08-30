import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
  ScrollView,
  Platform,
} from "react-native";
import {
  GoogleSignin,
  User,
  statusCodes,
  isErrorWithCode,
  isSuccessResponse,
  isNoSavedCredentialFoundResponse,
} from "@react-native-google-signin/google-signin";

// Configure Google Sign-In
GoogleSignin.configure({
  webClientId:
    "208670031693-9maosv8fhnqqq114f92r4bs9799mev4g.apps.googleusercontent.com",
  scopes: [
    "https://www.googleapis.com/auth/drive.file",
    "https://www.googleapis.com/auth/userinfo.email",
    "openid",
    "profile",
    "email",
  ],
});

export default function HomeScreen(): JSX.Element {
  const [userData, setUserData] = useState<User | null>(null);

  const handleGoogleSignIn = async () => {
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      console.log("User Info:", userInfo);
      setUserData(userInfo.data);
    } catch (error: any) {
      console.error("Sign-In Error:", error);
      if (isErrorWithCode(error)) {
        switch (error.code) {
          case statusCodes.SIGN_IN_CANCELLED:
            Alert.alert("Cancelled", "User cancelled the login.");
            break;
          case statusCodes.IN_PROGRESS:
            Alert.alert("In Progress", "Sign in is already in progress.");
            break;
          case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
            Alert.alert("Error", "Play Services not available or outdated.");
            break;
          default:
            Alert.alert("Error", "An unknown error occurred.");
        }
      } else {
        Alert.alert("Error", "Something went wrong. Please try again.");
      }
    }
  };

  const getCurrentUser = async () => {
    try {
      const response = await GoogleSignin.signInSilently();
      if (isSuccessResponse(response)) {
        console.log("Current User:", response);
        setUserData(response.data.user);
      } else if (isNoSavedCredentialFoundResponse(response)) {
        Alert.alert("No User", "No saved credentials found.");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to fetch current user.");
    }
  };

  const handleLogout = async () => {
    try {
      await GoogleSignin.revokeAccess();
      await GoogleSignin.signOut();
      setUserData(null);
      Alert.alert("Logged Out", "You have been signed out.");
    } catch (error) {
      console.error("Logout Error:", error);
      Alert.alert("Error", "Failed to log out.");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>👋R Hey uys, welcome!</Text>

      <TouchableOpacity style={styles.button} onPress={handleGoogleSignIn}>
        <Text style={styles.buttonText}>Sign in with Google</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryButton} onPress={getCurrentUser}>
        <Text style={styles.secondaryButtonText}>Get Current User</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.secondaryButton, { marginTop: 10 }]}
        onPress={handleLogout}
      >
        <Text style={styles.secondaryButtonText}>Logout</Text>
      </TouchableOpacity>

      <View style={styles.statusBox}>
        <Text style={styles.statusText}>
          Status:{" "}
          <Text
            style={{ fontWeight: "bold", color: userData ? "green" : "red" }}
          >
            {userData ? "Signed In" : "Signed Out"}
          </Text>
        </Text>
      </View>

      {userData && (
        <View style={styles.jsonBox}>
          <Text style={styles.jsonTitle}>User Data:</Text>
          <Text style={styles.jsonText}>
            {JSON.stringify(userData, null, 2)}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F2F4F7",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 30,
    color: "#333",
  },
  button: {
    backgroundColor: "#4285F4",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginBottom: 16,
    width: "80%",
    alignItems: "center",
  },
  buttonText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  secondaryButton: {
    backgroundColor: "#FFF",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderColor: "#4285F4",
    borderWidth: 2,
    width: "80%",
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#4285F4",
    fontWeight: "bold",
    fontSize: 16,
  },
  statusBox: {
    marginTop: 20,
    marginBottom: 10,
  },
  statusText: {
    fontSize: 16,
    color: "#333",
  },
  jsonBox: {
    marginTop: 10,
    backgroundColor: "#FFF",
    borderRadius: 8,
    padding: 16,
    width: "100%",
  },
  jsonTitle: {
    fontWeight: "bold",
    marginBottom: 10,
    fontSize: 16,
    color: "#333",
  },
  jsonText: {
    fontSize: 14,
    color: "#000",
  },
});

import React, { useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  GoogleSignin,
  statusCodes,
  isErrorWithCode,
  isSuccessResponse,
  isNoSavedCredentialFoundResponse,
} from "@react-native-google-signin/google-signin";
import { useUser } from "./UserContext";

const WEB_CLIENT_ID =
  "208670031693-9maosv8fhnqqq114f92r4bs9799mev4g.apps.googleusercontent.com";

export default function GoogleLogin() {
  const { user, setUser } = useUser();
  const [loading, setLoading] = React.useState(true);

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: WEB_CLIENT_ID,
      scopes: [
        "https://www.googleapis.com/auth/drive.file",
        "https://www.googleapis.com/auth/userinfo.email",
        "openid",
        "profile",
        "email",
      ],
    });
    (async () => {
      try {
        const res = await GoogleSignin.signInSilently();
        if (isSuccessResponse(res)) {
          setUser(res.data.user);
          await AsyncStorage.setItem(
            "googleUser",
            JSON.stringify(res.data.user)
          );
          console.log("GoogleLogin: Signed in silently", res.data.user);
        } else if (isNoSavedCredentialFoundResponse(res)) {
          setUser(null);
          await AsyncStorage.removeItem("googleUser");
          console.log("GoogleLogin: No saved credentials found");
        }
      } catch (error) {
        setUser(null);
        await AsyncStorage.removeItem("googleUser");
        console.log("GoogleLogin: Silent sign-in error", error);
      }
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGoogleSignIn = async () => {
    try {
      await GoogleSignin.hasPlayServices();
      const res = await GoogleSignin.signIn();
      if (isSuccessResponse(res)) {
        let signedInUser = res.data.user;
        const hasDrive = res.data.scopes?.includes(
          "https://www.googleapis.com/auth/drive.file"
        );
        if (!hasDrive) {
          const add = await GoogleSignin.addScopes({
            scopes: ["https://www.googleapis.com/auth/drive.file"],
          });
          if (add && isSuccessResponse(add)) {
            signedInUser = add.data.user;
          }
        }
        setUser(signedInUser);
        await AsyncStorage.setItem("googleUser", JSON.stringify(signedInUser));
        const currentUser = await GoogleSignin.getCurrentUser();
        console.log("GoogleLogin: User Info", signedInUser);
        console.log("Granted scopes:", currentUser?.scopes);
      }
    } catch (error: any) {
      setUser(null);
      await AsyncStorage.removeItem("googleUser");
      console.error("GoogleLogin: Sign-In Error", error);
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

  const handleLogout = async () => {
    try {
      await GoogleSignin.signOut();
      setUser(null);
      await AsyncStorage.removeItem("googleUser");
      Alert.alert("Logged Out", "You have been signed out.");
      console.log("GoogleLogin: User logged out");
    } catch (error: any) {
      if (
        isErrorWithCode(error) &&
        error.code === statusCodes.SIGN_IN_REQUIRED
      ) {
        setUser(null);
        await AsyncStorage.removeItem("googleUser");
        console.log("GoogleLogin: Already signed out");
      } else {
        console.error("GoogleLogin: Logout Error", error);
        Alert.alert("Error", "Failed to log out.");
      }
    }
  };

  if (loading) return <ActivityIndicator style={{ margin: 20 }} />;

  return (
    <View style={{ alignItems: "center", marginBottom: 16 }}>
      {!user ? (
        <TouchableOpacity
          style={{ backgroundColor: "#4285F4", padding: 12, borderRadius: 8 }}
          onPress={handleGoogleSignIn}
        >
          <Text style={{ color: "#fff", fontWeight: "bold" }}>
            Sign in with Google
          </Text>
        </TouchableOpacity>
      ) : (
        <View style={{ alignItems: "center" }}>
          <Text style={{ fontWeight: "bold", marginBottom: 4 }}>
            Signed in as:
          </Text>
          <Text style={{ color: "#4285F4", marginBottom: 8 }}>
            {user.email}
          </Text>
          <TouchableOpacity
            style={{ backgroundColor: "#eee", padding: 10, borderRadius: 8 }}
            onPress={handleLogout}
          >
            <Text style={{ color: "#4285F4", fontWeight: "bold" }}>Logout</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

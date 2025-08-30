import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { styles } from "./styles";
import { useUser } from "../auth/UserContext";

export default function GoogleAccountBox() {
  const { user, setUser } = useUser();

  const handleLogout = () => {
    setUser(null);
  };

  if (!user) {
    return (
      <View style={styles.accountBox}>
        <Text style={styles.label}>Not signed in</Text>
      </View>
    );
  }

  return (
    <View style={styles.accountBox}>
      <Text style={styles.label}>Google Account:</Text>
      <Text style={styles.accountEmail}>{user.email || "No email found"}</Text>
      <TouchableOpacity
        style={[styles.button, { marginTop: 8 }]}
        onPress={handleLogout}
      >
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

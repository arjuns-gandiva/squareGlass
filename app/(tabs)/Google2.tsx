import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import GoogleLogin from "../../components/auth/GoogleLogin";

export default function GoogleLoginTest() {
  const [user, setUser] = useState(null);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>👋 Hey, welcome!</Text>
      <GoogleLogin onUserChange={setUser} />
      <View style={styles.statusBox}>
        <Text style={styles.statusText}>
          Status:{" "}
          <Text style={{ fontWeight: "bold", color: user ? "green" : "red" }}>
            {user ? "Signed In" : "Signed Out"}
          </Text>
        </Text>
      </View>
      {user && (
        <View style={styles.jsonBox}>
          <Text style={styles.jsonTitle}>User Data:</Text>
          <Text style={styles.jsonText}>{JSON.stringify(user, null, 2)}</Text>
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

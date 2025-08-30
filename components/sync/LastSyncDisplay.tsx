import React from "react";
import { Text } from "react-native";
import { styles } from "./styles";

export default function LastSyncDisplay({
  lastSync,
}: {
  lastSync: string | null;
}) {
  return (
    <Text style={styles.label}>
      Last Sync: {lastSync ? new Date(lastSync).toLocaleString() : "Never"}
    </Text>
  );
}

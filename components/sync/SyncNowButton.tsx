import React from "react";
import { Button } from "react-native";

export default function SyncNowButton({
  onSync,
}: {
  onSync: () => Promise<void>;
}) {
  return <Button title="Sync Now" onPress={onSync} />;
}

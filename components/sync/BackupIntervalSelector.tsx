import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { styles } from "./styles";

export type BackupOption =
  | { type: "minutes"; amount: number }
  | { type: "hours"; amount: number }
  | { type: "days"; amount: number }
  | { type: "time"; hour: number; minute: number };

const PRESETS: { label: string; value: BackupOption }[] = [
  { label: "Every 1 min", value: { type: "minutes", amount: 1 } },
  { label: "Every 1 hour", value: { type: "hours", amount: 1 } },
  { label: "Every 6 hours", value: { type: "hours", amount: 6 } },
  { label: "Every day", value: { type: "days", amount: 1 } },
  { label: "Morning (7:00 AM)", value: { type: "time", hour: 7, minute: 0 } },
  { label: "Night (11:00 PM)", value: { type: "time", hour: 23, minute: 0 } },
];

export default function BackupIntervalSelector({
  option,
  setOption,
}: {
  option: BackupOption;
  setOption: (v: BackupOption) => void;
}) {
  const [custom, setCustom] = useState({ n: "", unit: "hours" });

  const handlePreset = (opt: BackupOption) => {
    setOption(opt);
    console.log("Backup interval set to:", opt);
  };

  const handleCustom = () => {
    const n = parseInt(custom.n, 10);
    if (!isNaN(n) && n > 0) {
      const customOpt = { type: custom.unit as any, amount: n };
      setOption(customOpt);
      console.log("Backup interval set to (custom):", customOpt);
    }
  };

  return (
    <View style={styles.pickerColumn}>
      <Text style={styles.label}>Backup schedule</Text>
      {PRESETS.map((opt, idx) => (
        <TouchableOpacity
          key={idx}
          style={[
            styles.pickerButton,
            JSON.stringify(option) === JSON.stringify(opt.value) &&
              styles.pickerButtonActive,
          ]}
          onPress={() => handlePreset(opt.value)}
        >
          <Text
            style={[
              styles.pickerButtonText,
              JSON.stringify(option) === JSON.stringify(opt.value) &&
                styles.pickerButtonTextActive,
            ]}
          >
            {opt.label}
          </Text>
        </TouchableOpacity>
      ))}
      <View
        style={{ flexDirection: "row", alignItems: "center", marginTop: 8 }}
      >
        <TextInput
          style={styles.input}
          placeholder="N"
          keyboardType="numeric"
          value={custom.n}
          onChangeText={(n) => setCustom({ ...custom, n })}
        />
        <TouchableOpacity
          style={[
            styles.pickerButton,
            custom.unit === "hours" && styles.pickerButtonActive,
            { marginHorizontal: 2, paddingHorizontal: 10 },
          ]}
          onPress={() => setCustom({ ...custom, unit: "hours" })}
        >
          <Text
            style={
              custom.unit === "hours"
                ? styles.pickerButtonTextActive
                : styles.pickerButtonText
            }
          >
            hours
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.pickerButton,
            custom.unit === "days" && styles.pickerButtonActive,
            { marginHorizontal: 2, paddingHorizontal: 10 },
          ]}
          onPress={() => setCustom({ ...custom, unit: "days" })}
        >
          <Text
            style={
              custom.unit === "days"
                ? styles.pickerButtonTextActive
                : styles.pickerButtonText
            }
          >
            days
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.pickerButton} onPress={handleCustom}>
          <Text style={styles.pickerButtonText}>Set</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

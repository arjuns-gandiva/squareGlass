import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  label: { fontSize: 16, marginVertical: 10 },
  pickerColumn: { flexDirection: "column", alignItems: "center", marginVertical: 10, gap: 8 },
  pickerButton: {
    backgroundColor: "#FFF",
    borderColor: "#4285F4",
    borderWidth: 1,
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginVertical: 2,
    alignItems: "center",
  },
  pickerButtonActive: {
    backgroundColor: "#4285F4",
  },
  pickerButtonText: {
    color: "#4285F4",
    fontWeight: "bold",
    fontSize: 15,
  },
  pickerButtonTextActive: {
    color: "#FFF",
  },
  input: {
    borderWidth: 1,
    borderColor: "#4285F4",
    borderRadius: 6,
    padding: 6,
    width: 60,
    marginHorizontal: 4,
    textAlign: "center",
    backgroundColor: "#FFF",
  },
  info: { marginTop: 20, color: "#666", fontSize: 14, textAlign: "center" },
  button: {
    backgroundColor: "#4285F4",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  accountBox: {
    backgroundColor: "#FFF",
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    alignItems: "center",
    borderColor: "#4285F4",
    borderWidth: 1,
  },
  accountEmail: {
    fontWeight: "bold",
    color: "#4285F4",
    fontSize: 16,
  },
});
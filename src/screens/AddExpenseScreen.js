import { Picker } from "@react-native-picker/picker";
import { addDoc, collection, doc, updateDoc } from "firebase/firestore";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { db } from "../config/firebase";

export default function AddExpenseScreen({ route, navigation }) {
  const { project, expenseToEdit } = route.params || {};
  const isEditing = !!expenseToEdit;

  const [form, setForm] = useState(
    isEditing
      ? {
          expenseId: expenseToEdit.expenseId || "",
          date: expenseToEdit.date || new Date().toISOString().split("T")[0],
          amount: expenseToEdit.amount?.toString() || "",
          currency: expenseToEdit.currency || "USD",
          expenseType: expenseToEdit.expenseType || "Travel",
          paymentMethod: expenseToEdit.paymentMethod || "Cash",
          claimant: expenseToEdit.claimant || "",
          paymentStatus: expenseToEdit.paymentStatus || "Pending",
          description: expenseToEdit.description || "",
          location: expenseToEdit.location || "",
        }
      : {
          expenseId: "",
          date: new Date().toISOString().split("T")[0],
          amount: "",
          currency: "USD",
          expenseType: "Travel",
          paymentMethod: "Cash",
          claimant: "",
          paymentStatus: "Pending",
          description: "",
          location: "",
        },
  );
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (key, val) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const handleSubmit = async () => {
    if (!form.expenseId || !form.amount || !form.claimant) {
      Alert.alert(
        "Missing Fields",
        "Expense ID, Amount, and Claimant are required.",
      );
      return;
    }
    if (parseFloat(form.amount) <= 0) {
      Alert.alert("Invalid Amount", "Amount must be > 0");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        amount: parseFloat(form.amount),
        projectId: project.projectId,
      };
      if (isEditing) {
        await updateDoc(doc(db, "expenses", expenseToEdit.id), payload);
        Alert.alert("Success", "Expense updated in cloud!");
      } else {
        await addDoc(collection(db, "expenses"), payload);
        Alert.alert("Success", "Expense submitted to cloud!");
      }
      navigation.goBack();
    } catch (err) {
      Alert.alert(
        "Error",
        "Failed to save. Check connection & Firebase rules.",
      );
      console.error(err);
    }
    setSubmitting(false);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>
        {isEditing ? "Edit Expense" : "Add Expense"}
      </Text>
      <Text style={styles.subHeader}>Project: {project?.projectName}</Text>
      {["expenseId", "claimant", "description", "location"].map((key) => (
        <TextInput
          key={key}
          placeholder={key.charAt(0).toUpperCase() + key.slice(1)}
          style={styles.input}
          value={form[key]}
          onChangeText={(v) => handleChange(key, v)}
        />
      ))}
      <TextInput
        placeholder="Amount"
        style={styles.input}
        value={form.amount}
        onChangeText={(v) => handleChange("amount", v)}
        keyboardType="numeric"
      />
      <TextInput
        placeholder="Date (YYYY-MM-DD)"
        style={styles.input}
        value={form.date}
        onChangeText={(v) => handleChange("date", v)}
      />
      <Picker
        selectedValue={form.currency}
        onValueChange={(v) => handleChange("currency", v)}
        style={styles.picker}
      >
        {["USD", "EUR", "GBP", "AUD", "CAD", "JPY"].map((c) => (
          <Picker.Item key={c} label={c} value={c} />
        ))}
      </Picker>
      <Picker
        selectedValue={form.expenseType}
        onValueChange={(v) => handleChange("expenseType", v)}
        style={styles.picker}
      >
        {[
          "Travel",
          "Equipment",
          "Materials",
          "Services",
          "Software/Licenses",
          "Labour costs",
          "Utilities",
          "Miscellaneous",
        ].map((t) => (
          <Picker.Item key={t} label={t} value={t} />
        ))}
      </Picker>
      <Picker
        selectedValue={form.paymentMethod}
        onValueChange={(v) => handleChange("paymentMethod", v)}
        style={styles.picker}
      >
        {["Cash", "Credit Card", "Bank Transfer", "Cheque"].map((p) => (
          <Picker.Item key={p} label={p} value={p} />
        ))}
      </Picker>
      <Picker
        selectedValue={form.paymentStatus}
        onValueChange={(v) => handleChange("paymentStatus", v)}
        style={styles.picker}
      >
        {["Paid", "Pending", "Reimbursed"].map((s) => (
          <Picker.Item key={s} label={s} value={s} />
        ))}
      </Picker>
      <TouchableOpacity
        style={[styles.btn, submitting && styles.disabled]}
        onPress={handleSubmit}
        disabled={submitting}
      >
        {submitting ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={styles.btnText}>
            {isEditing ? "Update Expense" : "Submit Expense"}
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#F8F9FA" },
  header: { fontSize: 22, fontWeight: "bold", marginBottom: 4 },
  subHeader: { color: "#666", marginBottom: 16 },
  input: {
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#DDD",
  },
  picker: {
    backgroundColor: "#FFF",
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#DDD",
  },
  btn: {
    backgroundColor: "#2E7D32",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  disabled: { backgroundColor: "#81C784" },
  btnText: { color: "#FFF", fontWeight: "bold", fontSize: 16 },
});

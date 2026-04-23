import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { db } from "../config/firebase";

export default function ExpenseListScreen({ route, navigation }) {
  const { project } = route.params;
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch expenses when the screen mounts
  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      // Query the "expenses" collection where projectId matches the selected project
      const q = query(
        collection(db, "expenses"),
        where("projectId", "==", project.projectId),
      );
      const snapshot = await getDocs(q);

      const fetchedExpenses = snapshot.docs.map((doc) => ({
        id: doc.id, // Firestore document ID
        ...doc.data(),
      }));

      setExpenses(fetchedExpenses);
    } catch (err) {
      console.error("❌ Error fetching expenses:", err);
      Alert.alert("Error", "Failed to load expenses. Check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (expense) => {
    Alert.alert(
      "Delete Expense",
      `Remove expense "${expense.expenseId || expense.id}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              // Delete from Firestore
              await deleteDoc(doc(db, "expenses", expense.id));
              // Update local state immediately for smooth UI
              setExpenses((prev) => prev.filter((e) => e.id !== expense.id));
              Alert.alert("Success", "Expense deleted successfully.");
            } catch (err) {
              console.error("❌ Error deleting expense:", err);
              Alert.alert("Error", "Failed to delete expense from cloud.");
            }
          },
        },
      ],
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.info}>
        <Text style={styles.title}>
          {item.expenseType || "Unknown"} • ${Number(item.amount)?.toFixed(2)}
        </Text>
        <Text style={{ color: "#555" }}>
          Claimant: {item.claimant} | Date: {item.date}
        </Text>
        <Text
          style={{
            color: item.paymentStatus === "Pending" ? "#F57C00" : "#2E7D32",
            fontWeight: "600",
          }}
        >
          Status: {item.paymentStatus}
        </Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.btnEdit}
          onPress={() =>
            navigation.navigate("AddExpense", { project, expenseToEdit: item })
          }
        >
          <Text style={styles.btnText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.btnDelete}
          onPress={() => handleDelete(item)}
        >
          <Text style={styles.btnText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Expenses for: {project.projectName}</Text>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#1976D2"
          style={{ marginTop: 40 }}
        />
      ) : (
        <FlatList
          data={expenses}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 80 }}
          ListEmptyComponent={
            <Text style={styles.empty}>
              No expenses added yet. Tap + to add one.
            </Text>
          }
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("AddExpense", { project })}
      >
        <Text style={styles.fabText}>+ Add Expense</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#F5F5F5" },
  header: { fontSize: 20, fontWeight: "bold", marginBottom: 12 },
  card: {
    backgroundColor: "#FFF",
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    elevation: 2,
  },
  info: { marginBottom: 10 },
  title: { fontSize: 16, fontWeight: "bold", marginBottom: 4 },
  actions: { flexDirection: "row", justifyContent: "flex-end", gap: 10 },
  btnEdit: {
    backgroundColor: "#1976D2",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  btnDelete: {
    backgroundColor: "#D32F2F",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  btnText: { color: "#FFF", fontWeight: "600" },
  fab: {
    position: "absolute",
    bottom: 20,
    right: 20,
    backgroundColor: "#2E7D32",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 28,
    elevation: 5,
  },
  fabText: { color: "#FFF", fontWeight: "bold", fontSize: 16 },
  empty: { textAlign: "center", marginTop: 40, color: "#666", fontSize: 15 },
});

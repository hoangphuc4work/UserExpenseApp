import { collection, getDocs } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { db } from "../config/firebase";

export default function ProjectsScreen({ navigation }) {
  const [projects, setProjects] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  // Local state to store favorite project IDs
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    fetchProjects();
  }, []);

  // Toggle favorite locally
  const toggleFavorite = (projectId) => {
    setFavorites((prev) =>
      prev.includes(projectId)
        ? prev.filter((id) => id !== projectId)
        : [...prev, projectId],
    );
  };

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const projectsSnapshot = await getDocs(collection(db, "projects"));
      const allProjects = projectsSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      const expensesSnapshot = await getDocs(collection(db, "expenses"));
      const expenseCountMap = {};
      expensesSnapshot.docs.forEach((doc) => {
        const data = doc.data();
        if (data.projectId) {
          expenseCountMap[data.projectId] =
            (expenseCountMap[data.projectId] || 0) + 1;
        }
      });

      const projectsWithCounts = allProjects.map((p) => ({
        ...p,
        expenseCount: expenseCountMap[p.projectId] || 0,
      }));

      const filtered = projectsWithCounts.filter((p) => {
        if (!searchQuery.trim()) return true;
        const name = (p.projectName || "").toLowerCase();
        const manager = (p.projectManager || "").toLowerCase();
        const query = searchQuery.toLowerCase();
        return name.includes(query) || manager.includes(query);
      });

      setProjects(filtered);
    } catch (err) {
      console.error("❌ Firestore Error: ", err);
      Alert.alert(
        "Connection Error",
        "Failed to load projects. Check internet & Firebase config.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Search by project name or manager..."
        style={styles.input}
        value={searchQuery}
        onChangeText={setSearchQuery}
        onSubmitEditing={fetchProjects}
      />
      <TouchableOpacity style={styles.searchBtn} onPress={fetchProjects}>
        <Text style={styles.btnText}>🔄 Refresh / Search</Text>
      </TouchableOpacity>

      {loading ? (
        <ActivityIndicator
          size="large"
          style={{ marginTop: 40 }}
          color="#1976D2"
        />
      ) : (
        <FlatList
          data={projects}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const favKey = item.projectId || item.id;
            return (
              <View style={styles.card}>
                <TouchableOpacity
                  style={{ flex: 1 }}
                  onPress={() =>
                    navigation.navigate("ExpenseList", { project: item })
                  }
                >
                  <Text style={styles.title}>
                    {item.projectName || "Unnamed Project"}
                  </Text>
                  <Text style={styles.subtext}>
                    ID: {item.projectId || "N/A"} • Manager:{" "}
                    {item.projectManager || "N/A"}
                  </Text>
                  <Text style={styles.subtext}>
                    Location: {item.projectLocation || "N/A"}
                  </Text>
                  <Text style={styles.budgetText}>
                    Budget: ${Number(item.projectBudget)?.toFixed(2) || "0.00"}
                  </Text>
                  <Text style={{ fontSize: 12, color: "#888", marginTop: 4 }}>
                    Expenses: {item.expenseCount || 0}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.favBtn}
                  onPress={() => toggleFavorite(favKey)}
                >
                  <Text style={styles.favIcon}>
                    {favorites.includes(favKey) ? "⭐" : "☆"}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          }}
          ListEmptyComponent={
            <Text style={styles.empty}>
              No projects found. Tap Refresh or check Firebase Console.
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#F5F5F5" },
  input: {
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#CCC",
  },
  searchBtn: {
    backgroundColor: "#1976D2",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 16,
  },
  btnText: { color: "#FFF", fontWeight: "bold" },
  list: { paddingBottom: 20 },
  card: {
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    elevation: 2,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  favBtn: {
    padding: 4,
    marginLeft: 8,
    marginTop: 2,
  },
  favIcon: {
    fontSize: 24,
  },
  title: { fontSize: 18, fontWeight: "bold", marginBottom: 4 },
  subtext: { fontSize: 14, color: "#555", marginBottom: 2 },
  budgetText: {
    fontSize: 15,
    color: "#2E7D32",
    fontWeight: "bold",
    marginTop: 4,
  },
  empty: { textAlign: "center", marginTop: 40, color: "#666", fontSize: 15 },
});

import { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";
import { mobileApi } from "../../lib/api";

export default function CallsTab() {
  const [calls, setCalls] = useState<{ id: string; number: string; status: string; callType: string }[]>([]);

  useEffect(() => {
    mobileApi.calls().then((d) => setCalls(d.calls));
  }, []);

  return (
    <FlatList
      style={styles.container}
      data={calls}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ padding: 16 }}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.number}>{item.number}</Text>
          <View style={styles.row}>
            <Text style={styles.meta}>{item.callType}</Text>
            <Text style={[styles.status, item.status === "Answered" ? styles.answered : styles.missed]}>{item.status}</Text>
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f172a" },
  card: { backgroundColor: "#1e293b", borderRadius: 10, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: "#334155" },
  number: { color: "#fff", fontSize: 16, fontWeight: "500" },
  row: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  meta: { color: "#94a3b8", fontSize: 13 },
  status: { fontSize: 13, fontWeight: "600" },
  answered: { color: "#34d399" },
  missed: { color: "#f87171" },
});

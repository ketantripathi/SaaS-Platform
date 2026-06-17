import { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";
import { mobileApi } from "../../lib/api";

export default function CRMTab() {
  const [leads, setLeads] = useState<{ id: string; name: string; company: string; status: string }[]>([]);

  useEffect(() => {
    mobileApi.leads().then((d) => setLeads(d.leads));
  }, []);

  return (
    <FlatList
      style={styles.container}
      data={leads}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ padding: 16, gap: 8 }}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.company}>{item.company}</Text>
          <View style={styles.badge}><Text style={styles.badgeText}>{item.status}</Text></View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f172a" },
  card: { backgroundColor: "#1e293b", borderRadius: 10, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: "#334155" },
  name: { color: "#fff", fontSize: 16, fontWeight: "600" },
  company: { color: "#94a3b8", fontSize: 13, marginTop: 2 },
  badge: { alignSelf: "flex-start", backgroundColor: "#6366f120", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, marginTop: 8 },
  badgeText: { color: "#818cf8", fontSize: 12 },
});

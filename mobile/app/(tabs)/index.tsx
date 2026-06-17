import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { mobileApi } from "../../lib/api";

export default function DashboardTab() {
  const [stats, setStats] = useState({ totalLeads: 0, activeCalls: 0, unreadWhatsApp: 0, revenue: 0 });

  useEffect(() => {
    mobileApi.dashboard().then((d) => setStats(d.stats));
  }, []);

  const cards = [
    { label: "Leads", value: stats.totalLeads },
    { label: "Active Calls", value: stats.activeCalls },
    { label: "WhatsApp", value: stats.unreadWhatsApp },
    { label: "Revenue", value: `₹${stats.revenue.toLocaleString("en-IN")}` },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {cards.map((c) => (
        <View key={c.label} style={styles.card}>
          <Text style={styles.label}>{c.label}</Text>
          <Text style={styles.value}>{c.value}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f172a" },
  content: { padding: 16, gap: 12 },
  card: { backgroundColor: "#1e293b", borderRadius: 12, padding: 20, borderWidth: 1, borderColor: "#334155" },
  label: { color: "#94a3b8", fontSize: 14 },
  value: { color: "#fff", fontSize: 28, fontWeight: "bold", marginTop: 4 },
});

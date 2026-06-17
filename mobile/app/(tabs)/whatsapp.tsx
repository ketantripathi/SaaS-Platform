import { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";
import { mobileApi } from "../../lib/api";

export default function WhatsAppTab() {
  const [chats, setChats] = useState<{ id: string; contactName: string; lastMessage: string; unread: number }[]>([]);

  useEffect(() => {
    mobileApi.chats().then((d) => setChats(d.chats));
  }, []);

  return (
    <FlatList
      style={styles.container}
      data={chats}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ padding: 16 }}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.name}>{item.contactName}</Text>
            {item.unread > 0 && (
              <View style={styles.unread}><Text style={styles.unreadText}>{item.unread}</Text></View>
            )}
          </View>
          <Text style={styles.message} numberOfLines={1}>{item.lastMessage}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f172a" },
  card: { backgroundColor: "#1e293b", borderRadius: 10, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: "#334155" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  name: { color: "#fff", fontSize: 16, fontWeight: "600" },
  message: { color: "#94a3b8", fontSize: 13, marginTop: 4 },
  unread: { backgroundColor: "#6366f1", borderRadius: 10, minWidth: 20, height: 20, alignItems: "center", justifyContent: "center", paddingHorizontal: 6 },
  unreadText: { color: "#fff", fontSize: 11, fontWeight: "bold" },
});

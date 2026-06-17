import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      tabBarStyle: { backgroundColor: "#1e293b", borderTopColor: "#334155" },
      tabBarActiveTintColor: "#818cf8",
      tabBarInactiveTintColor: "#94a3b8",
      headerStyle: { backgroundColor: "#0f172a" },
      headerTintColor: "#fff",
    }}>
      <Tabs.Screen name="index" options={{ title: "Dashboard" }} />
      <Tabs.Screen name="crm" options={{ title: "CRM" }} />
      <Tabs.Screen name="calls" options={{ title: "Calls" }} />
      <Tabs.Screen name="whatsapp" options={{ title: "WhatsApp" }} />
    </Tabs>
  );
}

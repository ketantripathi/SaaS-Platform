import { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { mobileApi, setToken } from "../lib/api";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("amit@envisionstudio.in");
  const [password, setPassword] = useState("password123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    AsyncStorage.getItem("token").then((t) => {
      if (t) { setToken(t); router.replace("/(tabs)"); }
    });
  }, []);

  const login = async () => {
    setLoading(true);
    setError("");
    try {
      const { token } = await mobileApi.login(email, password);
      setToken(token);
      await AsyncStorage.setItem("token", token);
      router.replace("/(tabs)");
    } catch {
      setError("Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>EnvisionStudio</Text>
      <Text style={styles.subtitle}>CRM + Calling + WhatsApp</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="Email" placeholderTextColor="#64748b" autoCapitalize="none" />
      <TextInput style={styles.input} value={password} onChangeText={setPassword} placeholder="Password" placeholderTextColor="#64748b" secureTextEntry />
      <TouchableOpacity style={styles.button} onPress={login} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign In</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#0f172a" },
  logo: { fontSize: 28, fontWeight: "bold", color: "#fff", textAlign: "center" },
  subtitle: { fontSize: 14, color: "#94a3b8", textAlign: "center", marginBottom: 32, marginTop: 8 },
  input: { backgroundColor: "#1e293b", borderRadius: 10, padding: 14, color: "#fff", marginBottom: 12, borderWidth: 1, borderColor: "#334155" },
  button: { backgroundColor: "#6366f1", borderRadius: 10, padding: 16, alignItems: "center", marginTop: 8 },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  error: { color: "#f87171", textAlign: "center", marginBottom: 12 },
});

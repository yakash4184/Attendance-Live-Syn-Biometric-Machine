import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { io } from "socket.io-client";

const API_BASE = process.env.EXPO_PUBLIC_API_URL || "http://localhost:8081";
const TOKEN_KEY = "attendance_mobile_token";
const USER_KEY = "attendance_mobile_user";

function formatPercentage(value) {
  return `${Number(value || 0).toFixed(2)}%`;
}

export default function App() {
  const [booting, setBooting] = useState(true);
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);
  const [summary, setSummary] = useState({
    totalWorkingDays: 0,
    presentDays: 0,
    percentage: 0
  });
  const [records, setRecords] = useState([]);
  const [username, setUsername] = useState("asha");
  const [password, setPassword] = useState("123456");
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("");

  const today = new Date().toISOString().split("T")[0];

  const api = useMemo(() => {
    if (!token) {
      return null;
    }

    return axios.create({
      baseURL: API_BASE,
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
  }, [token]);

  useEffect(() => {
    async function restoreSession() {
      try {
        const [savedToken, savedUser] = await Promise.all([
          AsyncStorage.getItem(TOKEN_KEY),
          AsyncStorage.getItem(USER_KEY)
        ]);

        if (savedToken) {
          setToken(savedToken);
        }

        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch (_error) {
        Alert.alert("Error", "Could not restore app session");
      } finally {
        setBooting(false);
      }
    }

    restoreSession();
  }, []);

  useEffect(() => {
    if (!token) {
      return undefined;
    }

    const socket = io(API_BASE, {
      auth: { token }
    });

    socket.on("attendance:update", (payload) => {
      setSummary(payload.summary || {});
      setRecords(payload.records || []);
      setLastUpdated(payload.updatedAt || "");
    });

    return () => socket.disconnect();
  }, [token]);

  useEffect(() => {
    if (!api) {
      return;
    }

    async function fetchAttendance() {
      try {
        const { data } = await api.get("/api/attendance");
        setSummary(data.summary || {});
        setRecords(data.records || []);
        setLastUpdated(data.updatedAt || "");
      } catch (_error) {
        Alert.alert("Error", "Failed to fetch attendance from server");
      }
    }

    fetchAttendance();
  }, [api]);

  async function handleLogin() {
    setLoading(true);

    try {
      const { data } = await axios.post(`${API_BASE}/api/auth/login`, {
        username,
        password
      });

      await AsyncStorage.multiSet([
        [TOKEN_KEY, data.token],
        [USER_KEY, JSON.stringify(data.user)]
      ]);

      setToken(data.token);
      setUser(data.user);
      setSummary(data.summary || {});
      setRecords(data.records || []);
      setLastUpdated(data.updatedAt || "");
    } catch (_error) {
      Alert.alert("Login Failed", "Invalid username/password or API URL issue");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
    setToken("");
    setUser(null);
    setSummary({ totalWorkingDays: 0, presentDays: 0, percentage: 0 });
    setRecords([]);
    setLastUpdated("");
  }

  async function markAttendance(status) {
    if (!api) {
      return;
    }

    try {
      await api.post("/api/attendance", { status, date: today });
    } catch (_error) {
      Alert.alert("Error", "Could not update attendance");
    }
  }

  if (booting) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#1857c9" />
      </SafeAreaView>
    );
  }

  if (!token) {
    return (
      <SafeAreaView style={styles.page}>
        <View style={styles.loginCard}>
          <Text style={styles.title}>Attendance Live</Text>
          <Text style={styles.subtitle}>Demo: asha/123456 or ravi/123456</Text>

          <TextInput
            placeholder="Username"
            value={username}
            onChangeText={setUsername}
            style={styles.input}
            autoCapitalize="none"
          />

          <TextInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            style={styles.input}
            secureTextEntry
          />

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleLogin}
            disabled={loading}
          >
            <Text style={styles.buttonText}>{loading ? "Please wait..." : "Login"}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Dashboard</Text>
          <Text style={styles.subtitle}>{user?.name || "Employee"}</Text>
        </View>
        <TouchableOpacity style={styles.secondaryButton} onPress={handleLogout}>
          <Text style={styles.secondaryButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statGrid}>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Total Working</Text>
          <Text style={styles.cardValue}>{summary.totalWorkingDays || 0}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Present Days</Text>
          <Text style={styles.cardValue}>{summary.presentDays || 0}</Text>
        </View>
        <View style={[styles.card, styles.highlightCard]}>
          <Text style={[styles.cardLabel, styles.highlightText]}>Percentage</Text>
          <Text style={[styles.cardValue, styles.highlightText]}>
            {formatPercentage(summary.percentage)}
          </Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => markAttendance("PRESENT")}
        >
          <Text style={styles.buttonText}>Mark Present</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.dangerButton}
          onPress={() => markAttendance("ABSENT")}
        >
          <Text style={styles.buttonText}>Mark Absent</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.mutedText}>Today: {today}</Text>
      {lastUpdated ? (
        <Text style={styles.mutedText}>
          Last Live Update: {new Date(lastUpdated).toLocaleString("en-IN")}
        </Text>
      ) : null}

      <FlatList
        data={records}
        keyExtractor={(item) => item.date}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.recordRow}>
            <Text style={styles.recordDate}>{item.date}</Text>
            <Text
              style={[
                styles.recordStatus,
                item.status === "PRESENT" ? styles.present : styles.absent
              ]}
            >
              {item.status}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#f2f7ff",
    paddingHorizontal: 16,
    paddingVertical: 12
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  loginCard: {
    marginTop: 90,
    borderRadius: 16,
    padding: 18,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#d5e0f3"
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#15294f"
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    color: "#4f607b"
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccdaee",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 12,
    backgroundColor: "#fbfdff"
  },
  statGrid: {
    gap: 10,
    marginBottom: 14
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#d7e2f5",
    backgroundColor: "#ffffff",
    padding: 14
  },
  highlightCard: {
    backgroundColor: "#1857c9",
    borderColor: "#1857c9"
  },
  cardLabel: {
    color: "#60708b",
    fontSize: 13
  },
  cardValue: {
    marginTop: 8,
    fontSize: 28,
    fontWeight: "700",
    color: "#1a2f59"
  },
  highlightText: {
    color: "#ffffff"
  },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 8
  },
  primaryButton: {
    flex: 1,
    backgroundColor: "#1857c9",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center"
  },
  dangerButton: {
    flex: 1,
    backgroundColor: "#cf2f35",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center"
  },
  secondaryButton: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: "#deebff"
  },
  secondaryButtonText: {
    color: "#1f4c95",
    fontWeight: "700"
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "700"
  },
  mutedText: {
    fontSize: 12,
    color: "#5f6f8a",
    marginBottom: 4
  },
  listContent: {
    paddingVertical: 8,
    gap: 8
  },
  recordRow: {
    borderRadius: 12,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#d7e2f5",
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between"
  },
  recordDate: {
    color: "#21365d",
    fontWeight: "600"
  },
  recordStatus: {
    fontWeight: "700"
  },
  present: {
    color: "#0b8e61"
  },
  absent: {
    color: "#c53434"
  }
});

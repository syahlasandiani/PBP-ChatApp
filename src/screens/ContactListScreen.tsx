import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from "react-native";

import { db, auth } from "../firebase";
import { collection, onSnapshot } from "firebase/firestore";
import { AppUser } from "../types/User";

export default function ContactListScreen({ navigation }: any) {
  const [users, setUsers] = useState<AppUser[]>([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "users"), (snap) => {
      const list: AppUser[] = [];
      snap.forEach((d) => list.push(d.data() as AppUser));

      const filtered = list.filter(
        (u) => u.uid !== auth.currentUser?.uid
      );

      setUsers(filtered);
    });

    return unsub;
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Select a Contact</Text>

      <FlatList
        data={users}
        keyExtractor={(item) => item.uid}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() => navigation.navigate("Chat", { target: item })}
          >
            <Text style={styles.email}>{item.email}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { fontSize: 22, fontWeight: "600", marginBottom: 20 },
  row: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderColor: "#ddd",
  },
  email: { fontSize: 18 },
});
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
} from "react-native";

import { auth, db } from "../firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  where,
  orderBy,
} from "firebase/firestore";

import { launchImageLibrary } from "react-native-image-picker";
import { RootStackParamList } from "../../App";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

type Props = NativeStackScreenProps<RootStackParamList, "Chat">;

interface ChatMessage {
  id?: string;
  text?: string;
  image?: string;
  sender: string;
  receiver: string;
  createdAt: number;
  participants: string[];
}

export default function ChatScreen({ route, navigation }: Props) {
  if (!route.params || !route.params.target) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ color: "red" }}>Error: Missing chat target.</Text>
        <TouchableOpacity onPress={() => navigation.replace("Contacts")}>
          <Text style={{ color: "blue", marginTop: 10 }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const target = route.params.target;
  const current = auth.currentUser;

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    navigation.setOptions({ title: target.email });
  }, []);

  useEffect(() => {
    if (!current) return;

    const q = query(
      collection(db, "messages"),
      where("participants", "array-contains", current.uid),
      orderBy("createdAt", "asc")
    );

    const unsub = onSnapshot(q, (snap) => {
      const list: ChatMessage[] = [];

      snap.forEach((d) => {
        const data = d.data() as ChatMessage;

        if (
          data.participants.includes(current.uid) &&
          data.participants.includes(target.uid)
        ) {
          list.push({ ...data, id: d.id });
        }
      });

      setMessages(list);

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 200);
    });

    return unsub;
  }, []);

  const sendMessage = async () => {
    if (!current || !message.trim()) return;

    await addDoc(collection(db, "messages"), {
      text: message,
      sender: current.uid,
      receiver: target.uid,
      createdAt: Date.now(),
      participants: [current.uid, target.uid],
    });

    setMessage("");
  };

  const sendImage = async () => {
    const res = await launchImageLibrary({
      mediaType: "photo",
      selectionLimit: 1,
    });

    if (!res.assets || !res.assets[0]?.uri || !current) return;

    await addDoc(collection(db, "messages"), {
      image: res.assets[0].uri,
      sender: current.uid,
      receiver: target.uid,
      createdAt: Date.now(),
      participants: [current.uid, target.uid],
    });
  };

  const renderItem = ({ item }: { item: ChatMessage }) => {
    const isMe = item.sender === current?.uid;

    return (
      <View
        style={[styles.bubble, isMe ? styles.bubbleRight : styles.bubbleLeft]}
      >
        {item.text && (
          <Text style={[styles.text, isMe && { color: "white" }]}>
            {item.text}
          </Text>
        )}

        {item.image && (
          <Image source={{ uri: item.image }} style={styles.image} />
        )}
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderItem}
        keyExtractor={(i) => i.id ?? Math.random().toString()}
        contentContainerStyle={{ padding: 15 }}
      />

      <View style={styles.inputRow}>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Type message..."
          style={styles.input}
        />

        <TouchableOpacity onPress={sendMessage} style={styles.sendButton}>
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={sendImage} style={styles.cameraButton}>
          <Text style={{ fontSize: 22 }}>📷</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white" },

  bubble: {
    maxWidth: "75%",
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
  },

  bubbleLeft: {
    alignSelf: "flex-start",
    backgroundColor: "#E5E5EA",
    borderTopLeftRadius: 0,
  },

  bubbleRight: {
    alignSelf: "flex-end",
    backgroundColor: "#007AFF",
    borderTopRightRadius: 0,
  },

  text: { fontSize: 16, color: "#111" },

  image: {
    width: 200,
    height: 200,
    borderRadius: 12,
    marginTop: 5,
  },

  inputRow: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#ddd",
  },

  input: {
    flex: 1,
    backgroundColor: "#f1f1f1",
    paddingHorizontal: 15,
    borderRadius: 20,
    marginRight: 10,
  },

  sendButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 18,
    borderRadius: 20,
    justifyContent: "center",
  },

  sendText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },

  cameraButton: {
    justifyContent: "center",
    marginLeft: 8,
  },
});

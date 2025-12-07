import AsyncStorage from "@react-native-async-storage/async-storage";

const CHAT_KEY = "local_chats";

export async function saveChats(chats: any[]) {
  await AsyncStorage.setItem(CHAT_KEY, JSON.stringify(chats));
}

export async function loadChats() {
  const data = await AsyncStorage.getItem(CHAT_KEY);
  return data ? JSON.parse(data) : [];
}

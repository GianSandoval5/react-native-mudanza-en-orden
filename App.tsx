import React from "react";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { MobileLabMoveRepository } from "./src/features/moves/data/mobilelabRepository";
import { MoveApp } from "./src/features/moves/presentation/MoveApp";
import { MoveStore } from "./src/features/moves/presentation/store";

const endpoint =
  process.env.EXPO_PUBLIC_MOBILELAB_URL ||
  (Platform.OS === "android"
    ? "http://10.0.2.2:4566"
    : "http://127.0.0.1:4566");

const store = new MoveStore(new MobileLabMoveRepository(endpoint));

export default function App() {
  return (
    <SafeAreaProvider>
      <MoveApp store={store} endpoint={endpoint} />
    </SafeAreaProvider>
  );
}

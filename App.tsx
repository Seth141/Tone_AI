import { useFonts } from "expo-font";
import { NavigationContainer } from "@react-navigation/native";
import { ActivityIndicator, StatusBar, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppNavigator } from "./src/navigation/AppNavigator";
import { colors } from "./src/components/ui";

export default function App() {
  const [fontsLoaded] = useFonts({
    NDot: require("./public/fonts/Ndot-57.woff2"),
    "Ndot-55": require("./public/fonts/Ndot-55.woff2"),
    "Ndot-57": require("./public/fonts/Ndot-57.woff2"),
  });

  if (!fontsLoaded) {
    return (
      <SafeAreaProvider>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg }}>
          <ActivityIndicator color={colors.ink700} />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar barStyle="dark-content" />
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

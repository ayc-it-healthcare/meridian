import '@/global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, StyleSheet, View } from 'react-native';

import { AppStateProvider } from '@/state/store';
import { colors } from '@/ui/theme';

export default function RootLayout() {
  return (
    <AppStateProvider>
      {/* On a wide browser window the app stays phone-width, centered. */}
      <View style={styles.page}>
        <View style={styles.app}>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }} />
        </View>
      </View>
      <StatusBar style="dark" />
    </AppStateProvider>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', backgroundColor: Platform.OS === 'web' ? '#DDE5E2' : colors.paper },
  app: { flex: 1, width: '100%', maxWidth: 480, backgroundColor: colors.paper, overflow: 'hidden' },
});

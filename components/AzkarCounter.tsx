import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width, height } = Dimensions.get('window');

interface Theme {
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  displayBg: string;
  displayText: string;
}

const themes: Theme[] = [
  {
    name: 'Ocean',
    primary: '#1e3a8a',
    secondary: '#3b82f6',
    accent: '#06b6d4',
    background: '#0f172a',
    text: '#e2e8f0',
    displayBg: '#0c4a6e',
    displayText: '#7dd3fc',
  },
  {
    name: 'Forest',
    primary: '#166534',
    secondary: '#16a34a',
    accent: '#22c55e',
    background: '#0f172a',
    text: '#e2e8f0',
    displayBg: '#14532d',
    displayText: '#86efac',
  },
  {
    name: 'Sunset',
    primary: '#7c2d12',
    secondary: '#ea580c',
    accent: '#f59e0b',
    background: '#1c1917',
    text: '#fef3c7',
    displayBg: '#92400e',
    displayText: '#fde047',
  },
  {
    name: 'Purple',
    primary: '#581c87',
    secondary: '#9333ea',
    accent: '#a855f7',
    background: '#0f0a1a',
    text: '#f3e8ff',
    displayBg: '#4c1d95',
    displayText: '#c084fc',
  },
];

export default function AzkarCounter() {
  const [count, setCount] = useState(0);
  const [currentTheme, setCurrentTheme] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [buttonScale] = useState(new Animated.Value(1));
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuAnimation] = useState(new Animated.Value(0));
  const [screenIncrementEnabled, setScreenIncrementEnabled] = useState(false);

  useEffect(() => {
    loadCount();
    loadSettings();
  }, []);

  const loadCount = async () => {
    try {
      const savedCount = await AsyncStorage.getItem('azkarCount');
      if (savedCount !== null) {
        setCount(parseInt(savedCount));
      }
    } catch (error) {
      console.log('Error loading count:', error);
    }
  };

  const loadSettings = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('azkarTheme');
      const savedLock = await AsyncStorage.getItem('azkarLock');
      const savedHaptics = await AsyncStorage.getItem('azkarHaptics');
      const savedScreenIncrement = await AsyncStorage.getItem('azkarScreenIncrement');
      
      if (savedTheme !== null) setCurrentTheme(parseInt(savedTheme));
      if (savedLock !== null) setIsLocked(JSON.parse(savedLock));
      if (savedHaptics !== null) setHapticsEnabled(JSON.parse(savedHaptics));
      if (savedScreenIncrement !== null) setScreenIncrementEnabled(JSON.parse(savedScreenIncrement));
    } catch (error) {
      console.log('Error loading settings:', error);
    }
  };

  const saveCount = async (newCount: number) => {
    try {
      await AsyncStorage.setItem('azkarCount', newCount.toString());
    } catch (error) {
      console.log('Error saving count:', error);
    }
  };

  const saveSetting = async (key: string, value: any) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.log(`Error saving ${key}:`, error);
    }
  };

  const incrementCount = () => {
    if (isLocked) return;
    
    // Haptic feedback (subtle)
    if (hapticsEnabled) {
      Haptics.selectionAsync();
    }
    
    // Button animation (subtle)
    Animated.sequence([
      Animated.timing(buttonScale, {
        toValue: 0.98,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(buttonScale, {
        toValue: 1,
        duration: 80,
        useNativeDriver: true,
      }),
    ]).start();
    
    const newCount = count + 1;
    setCount(newCount);
    saveCount(newCount);
  };

  const handleScreenPress = () => {
    if (isMenuOpen) return;
    if (screenIncrementEnabled && !isLocked) {
      incrementCount();
    }
  };

  const resetCount = () => {
    if (isLocked) return;
    
    Alert.alert(
      'Reset Counter',
      'Are you sure you want to reset the counter to 0?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            // Haptic feedback
            if (hapticsEnabled) {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
            
            setCount(0);
            saveCount(0);
          },
        },
      ]
    );
  };

  const toggleLock = () => {
    const newLockState = !isLocked;
    setIsLocked(newLockState);
    saveSetting('azkarLock', newLockState);
  };

  const toggleHaptics = () => {
    const newHapticsState = !hapticsEnabled;
    setHapticsEnabled(newHapticsState);
    saveSetting('azkarHaptics', newHapticsState);
  };


  const toggleScreenIncrement = () => {
    const newScreenIncrementState = !screenIncrementEnabled;
    setScreenIncrementEnabled(newScreenIncrementState);
    saveSetting('azkarScreenIncrement', newScreenIncrementState);
  };

  const changeTheme = () => {
    if (!isMenuOpen) return; // ignore accidental presses when menu is closed
    const newTheme = (currentTheme + 1) % themes.length;
    setCurrentTheme(newTheme);
    saveSetting('azkarTheme', newTheme);
  };

  const toggleMenu = () => {
    const toValue = isMenuOpen ? 0 : 1;
    setIsMenuOpen(!isMenuOpen);
    
    Animated.spring(menuAnimation, {
      toValue,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  const theme = themes[currentTheme];

  return (
    <TouchableOpacity 
      style={[styles.container, { backgroundColor: theme.background }]} 
      onPress={handleScreenPress}
      activeOpacity={1}
    >
      {/* Settings Button - Top Left */}
      <View style={styles.settingsButtonContainer}>
        <TouchableOpacity
          style={[styles.settingsButton, { backgroundColor: theme.accent }]}
          onPress={toggleMenu}
          activeOpacity={0.8}
        >
          <Animated.View
            style={{
              transform: [
                {
                  rotate: menuAnimation.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '45deg'],
                  }),
                },
              ],
            }}
          >
            <Ionicons name="settings" size={24} color={theme.background} />
          </Animated.View>
        </TouchableOpacity>
      </View>

      {/* Theme Indicator */}
      <View style={[styles.themeIndicator, { backgroundColor: theme.secondary }]}>
        <Text style={[styles.themeText, { color: theme.background }]}>
          {theme.name}
        </Text>
      </View>

      {/* Main Counter Display - Bottom */}
      <View style={styles.counterContainer}>
        <View style={[styles.counterDevice, { backgroundColor: theme.primary, borderColor: theme.secondary }]}>
          {/* Digital Display */}
          <View style={[styles.display, { backgroundColor: '#00FFFF' }]}>
            <Text style={[styles.displayText, { color: '#000000' }]}>
              {count}
            </Text>
          </View>
          
          {/* Reset Button */}
          <TouchableOpacity
            style={[styles.resetButton, { backgroundColor: theme.secondary }]}
            onPress={resetCount}
            disabled={isLocked}
          >
            <Ionicons name="refresh" size={24} color={theme.background} />
          </TouchableOpacity>
          
          {/* Main Increment Button */}
          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            <TouchableOpacity
              style={[styles.mainButton, { backgroundColor: theme.accent }]}
              onPress={incrementCount}
              disabled={isLocked}
              activeOpacity={0.8}
            >
              <Text style={[styles.mainButtonText, { color: theme.background }]}>
                +
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>

      {/* Settings Overlay with backdrop (tap outside to close) */}
      {isMenuOpen && (
        <Pressable style={styles.settingsBackdrop} onPress={toggleMenu}>
          <Animated.View
            onStartShouldSetResponder={() => true}
            style={[
              styles.settingsOverlay,
              {
                opacity: menuAnimation,
                transform: [
                  {
                    scale: menuAnimation.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.95, 1],
                    }),
                  },
                ],
              },
            ]}
          >
        {/* Screen Increment Toggle */}
        <TouchableOpacity
          style={[styles.menuItem, { backgroundColor: screenIncrementEnabled ? theme.accent : theme.secondary }]}
          onPress={toggleScreenIncrement}
        >
          <Ionicons 
            name="expand" 
            size={24} 
            color={theme.background} 
          />
          <Text style={[styles.menuItemText, { color: theme.background, marginLeft: 12 }]}>
            {screenIncrementEnabled ? 'Screen Increment On' : 'Screen Increment Off'}
          </Text>
        </TouchableOpacity>

         {/* Haptics Toggle */}
         <TouchableOpacity
           style={[styles.menuItem, { backgroundColor: hapticsEnabled ? theme.accent : theme.secondary }]}
           onPress={toggleHaptics}
         >
           <Ionicons 
             name={hapticsEnabled ? "phone-portrait" : "phone-portrait-outline"} 
             size={24} 
             color={theme.background} 
           />
           <Text style={[styles.menuItemText, { color: theme.background, marginLeft: 12 }]}>
             {hapticsEnabled ? 'Haptics On' : 'Haptics Off'}
           </Text>
         </TouchableOpacity>


        {/* Lock/Unlock */}
        <TouchableOpacity
          style={[styles.menuItem, { backgroundColor: isLocked ? theme.accent : theme.secondary }]}
          onPress={toggleLock}
        >
          <Ionicons 
            name={isLocked ? "lock-closed" : "lock-open"} 
            size={24} 
            color={theme.background} 
          />
          <Text style={[styles.menuItemText, { color: theme.background, marginLeft: 12 }]}>
            {isLocked ? 'Locked' : 'Unlocked'}
          </Text>
        </TouchableOpacity>

        {/* Theme Change */}
        <TouchableOpacity
          style={[styles.menuItem, { backgroundColor: theme.accent }]}
          onPress={changeTheme}
        >
          <Ionicons name="color-palette" size={24} color={theme.background} />
          <Text style={[styles.menuItemText, { color: theme.background, marginLeft: 12 }]}>
            Change Theme
          </Text>
        </TouchableOpacity>
          </Animated.View>
        </Pressable>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60, // Add top padding to avoid status bar
    paddingBottom: 70,
  },
  settingsButtonContainer: {
    position: 'absolute',
    top: 60, // Align with theme indicator
    left: 20,
    zIndex: 10,
  },
  settingsButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  themeIndicator: {
    position: 'absolute',
    top: 60, // Align with settings button
    right: 20,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 15,
    zIndex: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  themeText: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  counterContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 0, // Move counter even further down
  },
  counterDevice: {
    width: width * 0.8,
    height: width * 0.82, // Slightly taller device for better ergonomics
    borderRadius: 30,
    borderWidth: 3,
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
    position: 'relative', // For absolute positioning of reset button
  },
  display: {
    width: '100%',
    height: 80,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  displayText: {
    fontSize: 42,
    fontFamily: 'monospace',
    fontWeight: '900',
    letterSpacing: 0,
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 0,
    includeFontPadding: false,
    textAlignVertical: 'center',
    color: '#000000',
  },
  resetButton: {
    position: 'absolute',
    top: 140, // Moved further down so it doesn't overlap digits
    left: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  mainButton: {
    width: 135,
    height: 135,
    borderRadius: 67.5, // Perfect circle (135/2)
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  mainButtonText: {
    fontSize: 52,
    fontWeight: 'bold',
  },
  settingsOverlay: {
    position: 'absolute',
    top: 120, // Below the settings button
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
    maxHeight: height * 0.6,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 15,
    marginBottom: 10,
    minHeight: 50,
  },
  menuItemText: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  settingsBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-start',
  },
});

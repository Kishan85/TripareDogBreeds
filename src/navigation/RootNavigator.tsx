import React, {useMemo} from 'react';
import {
  NavigationContainer,
  DarkTheme,
  DefaultTheme,
  type Theme,
} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useColorScheme} from 'react-native';
import {BreedDetailScreen} from '../screens/BreedDetailScreen';
import {BreedListScreen} from '../screens/BreedListScreen';
import {useThemeColors} from '../theme/colors';
import type {RootStackParamList} from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const scheme = useColorScheme();
  const colors = useThemeColors();

  const theme = useMemo<Theme>(() => {
    const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        primary: colors.primary,
      },
    };
  }, [scheme, colors]);

  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator>
        <Stack.Screen
          name="BreedList"
          component={BreedListScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="BreedDetail"
          component={BreedDetailScreen}
          options={({route}) => ({
            title: route.params.breedName,
            headerBackTitle: 'Breeds',
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

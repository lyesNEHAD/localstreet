jest.mock('@expo/vector-icons/MaterialIcons', () => 'MaterialIcons');
jest.mock('expo-image', () => {
  const { View } = require('react-native');

  return {
    Image: View,
  };
});

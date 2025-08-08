import { FlashList } from '@shopify/flash-list';
import { StyleSheet } from 'react-native';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

const DATA = Array.from({ length: 1000 }, (_, index) => ({
  id: index,
  title: `Item ${index}`,
  subtitle: `Subtitle for item ${index}`,
}));

export const FlashListBase = () => {
  const renderItem = ({ item }: { item: (typeof DATA)[number] }) => (
    <ThemedView style={styles.itemContainer}>
      <ThemedText style={styles.title}>{item.title}</ThemedText>
      <ThemedText style={styles.subtitle}>{item.subtitle}</ThemedText>
    </ThemedView>
  );

  return (
    <ThemedView style={styles.container}>
      <FlashList
        data={DATA}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        estimatedItemSize={100}
        showsVerticalScrollIndicator={false}
      />
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  itemContainer: {
    backgroundColor: 'white',
    padding: 16,
    marginVertical: 4,
    marginHorizontal: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
});

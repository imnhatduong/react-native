import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { memo, useCallback, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

interface Item {
  id: number;
  title: string;
  subtitle: string;
  imageUrl: string;
}

const ItemComponent = memo(({ item }: { item: Item }) => (
  <ThemedView style={styles.itemContainer}>
    <Image source={{ uri: item.imageUrl }} style={styles.image} />
    <ThemedView style={styles.textContainer}>
      <ThemedText style={styles.title}>{item.title}</ThemedText>
      <ThemedText style={styles.subtitle}>{item.subtitle}</ThemedText>
    </ThemedView>
  </ThemedView>
));

ItemComponent.displayName = 'ItemComponent';

export const OptimizedFlashListExample = () => {
  const data = useMemo(
    () =>
      Array.from({ length: 10000 }, (_, index) => ({
        id: index,
        title: `Item ${index}`,
        subtitle: `Subtitle for item ${index}`,
        imageUrl: `https://picsum.photos/50/50?random=${index}`,
      })),
    [],
  );

  const renderItem = useCallback(
    ({ item }: { item: Item }) => <ItemComponent item={item} />,
    [],
  );

  // Memoize keyExtractor
  const keyExtractor = useCallback((item: Item) => item.id.toString(), []);

  return (
    <ThemedView style={styles.container}>
      <FlashList
        data={data}
        renderItem={renderItem}
        keyExtractor={item => keyExtractor(item)}
        estimatedItemSize={100}
        // Performance optimizations
        removeClippedSubviews={true}
        // Memory optimizations
        // getItemType={item => item.type || 'default'}
        // UI improvements
        showsVerticalScrollIndicator={false}
        // overScrollMode="never"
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
    flexDirection: 'row',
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
  image: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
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

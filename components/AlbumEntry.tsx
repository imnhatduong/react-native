import { Image } from 'expo-image';
import * as MediaLibrary from 'expo-media-library';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

export const AlbumEntry = ({ album }: { album: MediaLibrary.Album }) => {
  const [assets, setAssets] = useState<MediaLibrary.Asset[]>([]);

  useEffect(() => {
    async function getAlbumAssets() {
      const albumAssets = await MediaLibrary.getAssetsAsync({ album });
      setAssets(albumAssets.assets);
    }
    getAlbumAssets();
  }, [album]);

  return (
    <ThemedView style={styles.albumContainer}>
      <ThemedText type="title">
        {album.title} - {album.assetCount ?? 'no'} assets
      </ThemedText>
      <ThemedView style={styles.albumAssetsContainer}>
        {assets &&
          assets.map(asset => (
            <ThemedView key={asset.id}>
              <Image
                source={{ uri: asset.uri }}
                style={{ width: 100, height: 100 }}
              />
            </ThemedView>
          ))}
      </ThemedView>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 8,
    justifyContent: 'center',
    ...Platform.select({
      android: {
        paddingTop: 40,
      },
    }),
  },
  albumContainer: {
    paddingHorizontal: 20,
    marginBottom: 12,
    gap: 4,
  },
  albumAssetsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});

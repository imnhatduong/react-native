import * as FileSystem from 'expo-file-system';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

// Type definitions for better type safety
interface FileItem {
  name: string;
  path: string;
  isDirectory: boolean;
  size?: number;
  modificationTime?: number;
  exists: boolean;
}

interface SelectedFile {
  path: string;
  content: string;
}

export const ExpoFileSystemExample = () => {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [currentPath, setCurrentPath] = useState<string>(
    FileSystem.documentDirectory || '',
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [newFileName, setNewFileName] = useState<string>('');
  const [fileContent, setFileContent] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null);

  const loadFiles = async (): Promise<void> => {
    try {
      setLoading(true);
      const fileList = await FileSystem.readDirectoryAsync(currentPath);

      const filesWithInfo: FileItem[] = await Promise.all(
        fileList.map(async (fileName: string): Promise<FileItem> => {
          const filePath = `${currentPath}${fileName}`;

          try {
            const info = await FileSystem.getInfoAsync(filePath);

            return {
              name: fileName,
              path: filePath,
              isDirectory: info.isDirectory || false,
              size: 'size' in info ? info.size : undefined,
              modificationTime:
                'modificationTime' in info ? info.modificationTime : undefined,
              exists: info.exists,
            };
          } catch (error) {
            // Fallback for files that can't be accessed
            return {
              name: fileName,
              path: filePath,
              isDirectory: false,
              exists: false,
            };
          }
        }),
      );

      setFiles(filesWithInfo.filter(file => file.exists));
    } catch (error) {
      console.error('Load files error:', error);
      Alert.alert('Error', `Failed to load files: ${(error as Error).message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, [currentPath]);

  // Safe file creation
  const createFile = async (): Promise<void> => {
    if (!newFileName.trim()) {
      Alert.alert('Error', 'Please enter a file name');
      return;
    }

    try {
      const filePath = `${currentPath}${newFileName.trim()}`;
      await FileSystem.writeAsStringAsync(filePath, fileContent || '');
      setNewFileName('');
      setFileContent('');
      await loadFiles();
      Alert.alert('Success', 'File created successfully!');
    } catch (error) {
      console.error('Create file error:', error);
      Alert.alert(
        'Error',
        `Failed to create file: ${(error as Error).message}`,
      );
    }
  };

  // Safe folder creation
  const createFolder = async (folderName: string): Promise<void> => {
    if (!folderName.trim()) {
      Alert.alert('Error', 'Please enter a folder name');
      return;
    }

    try {
      const folderPath = `${currentPath}${folderName.trim()}/`;
      await FileSystem.makeDirectoryAsync(folderPath, { intermediates: true });
      await loadFiles();
      Alert.alert('Success', 'Folder created successfully!');
    } catch (error) {
      console.error('Create folder error:', error);
      Alert.alert(
        'Error',
        `Failed to create folder: ${(error as Error).message}`,
      );
    }
  };

  // Safe file reading
  const readFile = async (filePath: string): Promise<void> => {
    try {
      const content = await FileSystem.readAsStringAsync(filePath);
      setSelectedFile({ path: filePath, content });
    } catch (error) {
      console.error('Read file error:', error);
      Alert.alert('Error', `Failed to read file: ${(error as Error).message}`);
    }
  };

  // Safe file deletion
  const deleteItem = async (
    itemPath: string,
    isDirectory: boolean,
  ): Promise<void> => {
    Alert.alert(
      'Confirm Delete',
      `Are you sure you want to delete this ${isDirectory ? 'folder' : 'file'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await FileSystem.deleteAsync(itemPath);
              await loadFiles();
              if (selectedFile?.path === itemPath) {
                setSelectedFile(null);
              }
            } catch (error) {
              console.error('Delete error:', error);
              Alert.alert(
                'Error',
                `Failed to delete: ${(error as Error).message}`,
              );
            }
          },
        },
      ],
    );
  };

  // Safe file copying
  const copyFile = async (
    sourcePath: string,
    fileName: string,
  ): Promise<void> => {
    try {
      const destinationPath = `${currentPath}copy_of_${fileName}`;
      await FileSystem.copyAsync({ from: sourcePath, to: destinationPath });
      await loadFiles();
      Alert.alert('Success', 'File copied successfully!');
    } catch (error) {
      console.error('Copy file error:', error);
      Alert.alert('Error', `Failed to copy file: ${(error as Error).message}`);
    }
  };

  // Safe file info retrieval
  const getFileInfo = async (filePath: string): Promise<void> => {
    try {
      const info = await FileSystem.getInfoAsync(filePath);

      const sizeText =
        'size' in info && typeof info.size === 'number'
          ? formatFileSize(info.size)
          : 'Unknown';

      const modifiedText =
        'modificationTime' in info && typeof info.modificationTime === 'number'
          ? formatDate(info.modificationTime)
          : 'Unknown';

      Alert.alert(
        'File Info',
        `Path: ${info.uri}\n` +
          `Size: ${sizeText}\n` +
          `Modified: ${modifiedText}\n` +
          `Is Directory: ${info.isDirectory ? 'Yes' : 'No'}\n` +
          `Exists: ${info.exists ? 'Yes' : 'No'}`,
      );
    } catch (error) {
      console.error('Get file info error:', error);
      Alert.alert(
        'Error',
        `Failed to get file info: ${(error as Error).message}`,
      );
    }
  };

  // Safe storage info
  const getStorageInfo = async (): Promise<void> => {
    try {
      const [freeSize, totalSize] = await Promise.all([
        FileSystem.getFreeDiskStorageAsync(),
        FileSystem.getTotalDiskCapacityAsync(),
      ]);

      const usedSize = totalSize - freeSize;
      const usagePercentage = ((usedSize / totalSize) * 100).toFixed(1);

      Alert.alert(
        'Storage Info',
        `Total: ${formatFileSize(totalSize)}\n` +
          `Used: ${formatFileSize(usedSize)}\n` +
          `Free: ${formatFileSize(freeSize)}\n` +
          `Usage: ${usagePercentage}%`,
      );
    } catch (error) {
      console.error('Storage info error:', error);
      Alert.alert(
        'Error',
        `Failed to get storage info: ${(error as Error).message}`,
      );
    }
  };

  // Navigation helpers
  const goBack = (): void => {
    if (!FileSystem.documentDirectory) return;

    const pathParts = currentPath.split('/').filter(part => part !== '');
    const docParts = FileSystem.documentDirectory
      .split('/')
      .filter(part => part !== '');

    if (pathParts.length > docParts.length) {
      pathParts.pop();
      const newPath = '/' + pathParts.join('/') + '/';
      setCurrentPath(newPath);
    }
  };

  const navigateToFolder = (folderPath: string): void => {
    setCurrentPath(folderPath);
    setSelectedFile(null);
  };

  // Utility functions
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (timestamp: number): string => {
    return new Date(timestamp * 1000).toLocaleDateString();
  };

  const getFileIcon = (fileName: string): string => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    const iconMap: Record<string, string> = {
      txt: '📝',
      md: '📝',
      json: '📋',
      js: '⚙️',
      jsx: '⚙️',
      ts: '⚙️',
      tsx: '⚙️',
      png: '🖼️',
      jpg: '🖼️',
      jpeg: '🖼️',
      gif: '🖼️',
      mp3: '🎵',
      wav: '🎵',
      aac: '🎵',
      mp4: '🎬',
      mov: '🎬',
      avi: '🎬',
      pdf: '📕',
      zip: '🗜️',
      rar: '🗜️',
      '7z': '🗜️',
      html: '🌐',
      css: '🌐',
    };
    return iconMap[extension || ''] || '📄';
  };

  const isValidPath = (path: string): boolean => {
    return FileSystem.documentDirectory?.startsWith(path) || false;
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.pathText} numberOfLines={2}>
          📁{' '}
          {currentPath.replace(
            FileSystem.documentDirectory || '',
            'Documents/',
          )}
        </Text>
        {currentPath !== FileSystem.documentDirectory && (
          <TouchableOpacity onPress={goBack} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* File Creation */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Create New File</Text>
        <TextInput
          style={styles.input}
          placeholder="File name (e.g., myfile.txt)"
          value={newFileName}
          onChangeText={setNewFileName}
        />
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="File content (optional)"
          value={fileContent}
          onChangeText={setFileContent}
          multiline
          numberOfLines={3}
        />

        <View style={styles.buttonRow}>
          <TouchableOpacity
            onPress={createFile}
            style={[styles.button, styles.primaryButton]}
          >
            <Text style={styles.buttonText}>📄 Create File</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              Alert.prompt('Create Folder', 'Enter folder name:', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Create', onPress: name => name && createFolder(name) },
              ]);
            }}
            style={[styles.button, styles.secondaryButton]}
          >
            <Text style={styles.buttonText}>📁 New Folder</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Files List */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Files & Folders ({files.length})
          </Text>
          <TouchableOpacity onPress={loadFiles} disabled={loading}>
            <Text style={styles.refreshText}>{loading ? '⏳' : '🔄'}</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#007AFF"
            style={styles.loader}
          />
        ) : (
          files.map((file, index) => (
            <View key={`${file.path}-${index}`} style={styles.fileItem}>
              <TouchableOpacity
                style={styles.fileInfo}
                onPress={() => {
                  if (file.isDirectory) {
                    navigateToFolder(file.path + '/');
                  } else {
                    readFile(file.path);
                  }
                }}
                onLongPress={() => getFileInfo(file.path)}
              >
                <Text style={styles.fileName}>
                  {file.isDirectory ? '📁' : getFileIcon(file.name)} {file.name}
                </Text>
                <Text style={styles.fileDetails}>
                  {file.isDirectory
                    ? 'Folder'
                    : `${file.size ? formatFileSize(file.size) : 'Unknown size'} • ${file.modificationTime ? formatDate(file.modificationTime) : 'Unknown date'}`}
                </Text>
              </TouchableOpacity>

              <View style={styles.fileActions}>
                {!file.isDirectory && (
                  <TouchableOpacity
                    onPress={() => copyFile(file.path, file.name)}
                  >
                    <Text style={styles.actionIcon}>📋</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={() => deleteItem(file.path, file.isDirectory)}
                >
                  <Text style={[styles.actionIcon, styles.deleteIcon]}>🗑️</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        {files.length === 0 && !loading && (
          <Text style={styles.emptyText}>No files or folders found</Text>
        )}
      </View>

      {/* File Viewer */}
      {selectedFile && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>File Content</Text>
          <Text style={styles.selectedFileName}>
            {getFileIcon(selectedFile.path)}{' '}
            {selectedFile.path.split('/').pop()}
          </Text>
          <ScrollView style={styles.contentViewer}>
            <Text style={styles.fileContentText}>
              {selectedFile.content.length > 1000
                ? selectedFile.content.substring(0, 1000) +
                  '\n... (content truncated)'
                : selectedFile.content}
            </Text>
          </ScrollView>
          <TouchableOpacity
            onPress={() => setSelectedFile(null)}
            style={[styles.button, styles.closeButton]}
          >
            <Text style={styles.buttonText}>❌ Close</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* System Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>System Information</Text>

        <TouchableOpacity
          onPress={getStorageInfo}
          style={[styles.button, styles.infoButton]}
        >
          <Text style={styles.buttonText}>💾 Storage Info</Text>
        </TouchableOpacity>

        <Text style={styles.infoText}>📱 Document Directory:</Text>
        <Text style={styles.pathInfo}>{FileSystem.documentDirectory}</Text>

        <Text style={styles.infoText}>💾 Cache Directory:</Text>
        <Text style={styles.pathInfo}>{FileSystem.cacheDirectory}</Text>

        <Text style={styles.infoText}>📊 Current Stats:</Text>
        <Text style={styles.pathInfo}>
          Files: {files.filter(f => !f.isDirectory).length} | Folders:{' '}
          {files.filter(f => f.isDirectory).length} | Total: {files.length}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: 'white',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pathText: {
    fontSize: 14,
    color: '#495057',
    flex: 1,
    marginRight: 8,
  },
  backButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  backButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  section: {
    backgroundColor: 'white',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 16,
  },
  refreshText: {
    fontSize: 18,
  },
  input: {
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  button: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    flex: 1,
    marginRight: 6,
  },
  secondaryButton: {
    backgroundColor: '#6c757d',
    flex: 1,
    marginLeft: 6,
  },
  closeButton: {
    backgroundColor: '#dc3545',
  },
  infoButton: {
    backgroundColor: '#17a2b8',
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  buttonRow: {
    flexDirection: 'row',
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f8f9fa',
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 4,
  },
  fileDetails: {
    fontSize: 12,
    color: '#6c757d',
  },
  fileActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIcon: {
    fontSize: 16,
    marginLeft: 10,
    padding: 4,
  },
  deleteIcon: {
    color: '#dc3545',
  },
  emptyText: {
    textAlign: 'center',
    color: '#6c757d',
    fontStyle: 'italic',
    padding: 20,
  },
  selectedFileName: {
    fontSize: 14,
    color: '#495057',
    marginBottom: 8,
    fontWeight: '600',
  },
  contentViewer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    maxHeight: 200,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  fileContentText: {
    fontSize: 13,
    color: '#495057',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    lineHeight: 18,
  },
  infoText: {
    fontSize: 14,
    color: '#495057',
    marginBottom: 4,
    fontWeight: '600',
  },
  pathInfo: {
    fontSize: 12,
    color: '#6c757d',
    marginBottom: 12,
    paddingLeft: 8,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  loader: {
    padding: 20,
  },
});

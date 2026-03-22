import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppContext } from '../context/AppContext';
import { uploadPolicy } from '../services/api';

const MAX_SIZE = 20 * 1024 * 1024; // 20 MB
const SUPPORTED_MIME: Record<string, string> = {
  'application/pdf': 'PDF',
  'image/jpeg': 'JPEG',
  'image/png': 'PNG',
};

interface PickedFile {
  name: string;
  mimeType: string;
  size: number;
}

export default function UploadScreen() {
  const { state } = useAppContext();
  const router = useRouter();
  const [file, setFile] = useState<PickedFile | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  function validate(f: PickedFile): string | null {
    if (!SUPPORTED_MIME[f.mimeType]) {
      return `Unsupported format. Please upload PDF, JPEG, or PNG.`;
    }
    if (f.size > MAX_SIZE) {
      return `File is too large (${(f.size / 1024 / 1024).toFixed(1)} MB). Maximum is 20 MB.`;
    }
    return null;
  }

  async function pickDocument() {
    setError(null);
    const result = await DocumentPicker.getDocumentAsync({
      type: Object.keys(SUPPORTED_MIME),
      copyToCacheDirectory: true,
    });
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    const picked: PickedFile = {
      name: asset.name,
      mimeType: asset.mimeType ?? 'application/octet-stream',
      size: asset.size ?? 0,
    };
    const err = validate(picked);
    if (err) {
      setError(err);
      return;
    }
    setFile(picked);
  }

  async function pickCamera() {
    setError(null);
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setError('Camera permission is required to capture a photo of your policy.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    const picked: PickedFile = {
      name: asset.fileName ?? `policy_${Date.now()}.jpg`,
      mimeType: asset.mimeType ?? 'image/jpeg',
      size: asset.fileSize ?? 0,
    };
    const err = validate(picked);
    if (err) {
      setError(err);
      return;
    }
    setFile(picked);
  }

  async function handleUpload() {
    if (!file) return;
    setError(null);
    setUploading(true);
    setProgress(0);

    // Simulate progress (real progress would come from upload mechanism)
    const interval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 0.15, 0.9));
    }, 300);

    try {
      await uploadPolicy(state.userId, file.name, file.mimeType, file.size);
      setProgress(1);
      clearInterval(interval);
      if (Platform.OS === 'web') {
        alert('Policy uploaded! Extraction will begin shortly.');
      } else {
        Alert.alert('Success', 'Policy uploaded! Extraction will begin shortly.');
      }
      router.back();
    } catch (e: unknown) {
      clearInterval(interval);
      setError(e instanceof Error ? e.message : 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Upload Policy Document</Text>
      <Text style={styles.subtitle}>
        Upload your insurance policy as PDF, JPEG, or PNG (max 20 MB). The
        system will automatically extract coverage details.
      </Text>

      <View style={styles.pickerRow}>
        <Pressable style={styles.pickerBtn} onPress={pickDocument}>
          <Ionicons name="document-outline" size={32} color="#2563EB" />
          <Text style={styles.pickerLabel}>Choose File</Text>
        </Pressable>
        <Pressable style={styles.pickerBtn} onPress={pickCamera}>
          <Ionicons name="camera-outline" size={32} color="#2563EB" />
          <Text style={styles.pickerLabel}>Take Photo</Text>
        </Pressable>
      </View>

      {file && (
        <View style={styles.fileInfo}>
          <Ionicons name="document-attach" size={20} color="#10B981" />
          <View style={{ flex: 1 }}>
            <Text style={styles.fileName} numberOfLines={1}>
              {file.name}
            </Text>
            <Text style={styles.fileMeta}>
              {SUPPORTED_MIME[file.mimeType]} · {(file.size / 1024 / 1024).toFixed(2)} MB
            </Text>
          </View>
          <Pressable onPress={() => setFile(null)}>
            <Ionicons name="close-circle" size={20} color="#94A3B8" />
          </Pressable>
        </View>
      )}

      {uploading && (
        <View style={styles.progressContainer}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
          </View>
          <Text style={styles.progressText}>{Math.round(progress * 100)}%</Text>
        </View>
      )}

      {error && (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle" size={16} color="#DC2626" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <Pressable
        style={[styles.uploadBtn, (!file || uploading) && styles.uploadBtnDisabled]}
        onPress={handleUpload}
        disabled={!file || uploading}
      >
        {uploading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <>
            <Ionicons name="cloud-upload-outline" size={20} color="#FFFFFF" />
            <Text style={styles.uploadBtnText}>Upload Policy</Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 20 },
  heading: { fontSize: 22, fontWeight: '700', color: '#1E293B', marginBottom: 6 },
  subtitle: { fontSize: 14, lineHeight: 20, color: '#64748B', marginBottom: 24 },
  pickerRow: { flexDirection: 'row', gap: 16, marginBottom: 20 },
  pickerBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 24,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
  },
  pickerLabel: { fontSize: 14, fontWeight: '600', color: '#2563EB', marginTop: 8 },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#ECFDF5',
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
  },
  fileName: { fontSize: 14, fontWeight: '600', color: '#1E293B' },
  fileMeta: { fontSize: 12, color: '#64748B', marginTop: 2 },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  progressTrack: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E2E8F0',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: '#2563EB',
  },
  progressText: { fontSize: 13, fontWeight: '600', color: '#2563EB', width: 40 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    padding: 10,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: { flex: 1, fontSize: 13, color: '#DC2626' },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 'auto',
  },
  uploadBtnDisabled: { opacity: 0.5 },
  uploadBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});

import { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBookingLanguage } from '../../booking/LanguageContext';
import { uploadPhoto } from '../../data/photoUpload';
import {
  COLLECTIONS,
  PHOTO_STYLES,
  type ReferencePhoto,
} from '../../data/referencePhotos';
import { colors, fonts, radius, spacing } from '../../theme';
import { Button } from '../Button';
import { Chip } from './Chip';
import { PhotoImage } from './PhotoImage';

type Details = Pick<
  ReferencePhoto,
  'source' | 'title' | 'style' | 'notes' | 'collection'
>;

type Props = {
  // What is being added (no style yet) or edited.
  initial: Omit<Details, 'style'> & { style?: Details['style'] };
  // The picked file, when this is a new photo that still has to be uploaded.
  uri?: string;
  onSave: (details: Details) => void;
  onClose: () => void;
};

export function PhotoForm({ initial, uri, onSave, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { text } = useBookingLanguage();
  const [title, setTitle] = useState(initial.title);
  const [style, setStyle] = useState(initial.style);
  const [collection, setCollection] = useState(initial.collection);
  const [notes, setNotes] = useState(initial.notes);
  const [progress, setProgress] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const uploading = progress !== null;

  const save = async () => {
    if (!style) {
      return;
    }
    let source = initial.source;
    if (uri) {
      setFailed(false);
      setProgress(0);
      try {
        source = { uri: await uploadPhoto(uri, setProgress) };
      } catch {
        setFailed(true);
        setProgress(null);
        return;
      }
    }
    onSave({ source, title: title.trim(), style, collection, notes });
  };

  const close = () => {
    if (!uploading) {
      onClose();
    }
  };

  return (
    <Modal visible animationType="slide" onRequestClose={close}>
      <ScrollView
        style={styles.screen}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + spacing.md,
            paddingBottom: insets.bottom + spacing.lg,
          },
        ]}
      >
        <Text style={styles.heading} accessibilityRole="header">
          {uri ? text.gallery.newPhoto : text.gallery.editDetails}
        </Text>
        <PhotoImage source={initial.source} style={styles.preview} contain />

        <Text style={styles.caption}>{text.gallery.photoTitle}</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          maxLength={60}
          accessibilityLabel={text.gallery.photoTitle}
          selectionColor={colors.primary}
          style={styles.input}
        />

        <Text style={styles.caption}>{text.gallery.styleCategory}</Text>
        <View style={styles.chips}>
          {PHOTO_STYLES.map(item => (
            <Chip
              key={item}
              label={item}
              active={style === item}
              onPress={() => setStyle(item)}
            />
          ))}
        </View>

        <Text style={styles.caption}>{text.gallery.collection}</Text>
        <View style={styles.chips}>
          {COLLECTIONS.map(item => (
            <Chip
              key={item}
              label={text.gallery.collections[item]}
              active={collection === item}
              // Tapping the chosen one again takes the photo out of it.
              onPress={() =>
                setCollection(collection === item ? undefined : item)
              }
            />
          ))}
        </View>

        <Text style={styles.caption}>{text.gallery.notes}</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          multiline
          maxLength={300}
          accessibilityLabel={text.gallery.notes}
          selectionColor={colors.primary}
          style={[styles.input, styles.notes]}
        />

        {uploading && (
          <View accessibilityRole="progressbar" style={styles.track}>
            <View style={[styles.fill, { width: `${progress * 100}%` }]} />
          </View>
        )}
        {failed && (
          <Text style={styles.error} accessibilityLiveRegion="polite">
            {text.gallery.uploadFailed}
          </Text>
        )}
        {!style && <Text style={styles.caption}>{text.gallery.pickStyle}</Text>}

        <Button
          label={
            uploading
              ? text.gallery.uploading
              : failed
              ? text.gallery.retry
              : text.gallery.savePhoto
          }
          disabled={!style || uploading}
          onPress={save}
        />
        <Button
          label={text.gallery.cancel}
          variant="outline"
          disabled={uploading}
          onPress={close}
        />
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { gap: spacing.sm, paddingHorizontal: spacing.pageMargin },
  heading: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 22,
  },
  preview: { height: 260, borderRadius: radius.md, overflow: 'hidden' },
  caption: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  input: {
    minHeight: 48,
    paddingHorizontal: spacing.sm + 4,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
    color: colors.onSurface,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  notes: {
    minHeight: 84,
    paddingVertical: spacing.sm,
    textAlignVertical: 'top',
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  track: {
    height: 6,
    overflow: 'hidden',
    borderRadius: radius.full,
    backgroundColor: colors.surfaceCard,
  },
  fill: { height: '100%', backgroundColor: colors.primary },
  error: { color: colors.error, fontFamily: fonts.label, fontSize: 14 },
});

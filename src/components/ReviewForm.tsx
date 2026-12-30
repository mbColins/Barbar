import { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBookingLanguage } from '../booking/LanguageContext';
import type { Review } from '../data/reviews';
import { colors, fonts, radius, spacing } from '../theme';
import { Button } from './Button';
import { pickPhoto } from './photos/pickPhoto';
import { Stars } from './Stars';

type Draft = Pick<Review, 'rating' | 'comment' | 'photo'>;

type Props = {
  title: string; // what is being reviewed
  subtitle: string;
  initial?: Draft; // given when editing
  onSave: (draft: Draft) => void;
  onClose: () => void;
};

export function ReviewForm({
  title,
  subtitle,
  initial,
  onSave,
  onClose,
}: Props) {
  const insets = useSafeAreaInsets();
  const { text } = useBookingLanguage();
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [comment, setComment] = useState(initial?.comment ?? '');
  const [photo, setPhoto] = useState(initial?.photo);

  const addPhoto = async () => {
    const uri = await pickPhoto(launchImageLibrary, text);
    if (uri) {
      setPhoto({ uri });
    }
  };

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <ScrollView
        style={styles.screen}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + spacing.lg,
            paddingBottom: insets.bottom + spacing.lg,
          },
        ]}
      >
        <Text style={styles.heading} accessibilityRole="header">
          {initial ? text.reviews.editTitle : text.reviews.writeTitle}
        </Text>
        <Text style={styles.value}>{title}</Text>
        <Text style={styles.caption}>{subtitle}</Text>

        <Stars
          value={rating}
          size={36}
          onChange={setRating}
          label={text.reviews.stars}
        />
        {rating === 0 && (
          <Text style={[styles.caption, styles.center]}>
            {text.reviews.pickRating}
          </Text>
        )}

        <Text style={styles.caption}>{text.reviews.comment}</Text>
        <TextInput
          value={comment}
          onChangeText={setComment}
          multiline
          maxLength={500}
          accessibilityLabel={text.reviews.comment}
          selectionColor={colors.primary}
          style={styles.input}
        />

        {photo !== undefined && <Image source={photo} style={styles.photo} />}
        <Pressable
          accessibilityRole="button"
          onPress={photo === undefined ? addPhoto : () => setPhoto(undefined)}
          style={styles.link}
        >
          <Text style={styles.linkText}>
            {photo === undefined
              ? text.reviews.addPhoto
              : text.reviews.removePhoto}
          </Text>
        </Pressable>

        <Text style={styles.caption}>{text.reviews.localNote}</Text>
        <Button
          label={initial ? text.saveChanges : text.reviews.submit}
          disabled={rating === 0}
          onPress={() => onSave({ rating, comment: comment.trim(), photo })}
        />
        <Button
          label={text.gallery.cancel}
          variant="outline"
          onPress={onClose}
        />
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { gap: spacing.sm, paddingHorizontal: spacing.pageMargin },
  center: { textAlign: 'center' },
  heading: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 22,
  },
  value: { color: colors.onSurface, fontFamily: fonts.label, fontSize: 14 },
  caption: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  input: {
    minHeight: 120,
    padding: spacing.sm,
    textAlignVertical: 'top',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
    color: colors.onSurface,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  photo: { width: 120, height: 120, borderRadius: radius.md },
  link: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  linkText: { color: colors.primary, fontFamily: fonts.label, fontSize: 14 },
});

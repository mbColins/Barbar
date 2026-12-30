import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState, type ComponentProps } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { isBirthDate, isEmail, isPhone } from '../auth/validation';
import { useBookingLanguage } from '../booking/LanguageContext';
import { Avatar } from '../components/Avatar';
import { LanguageToggle } from '../components/booking/LanguageToggle';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { COUNTRIES, CountryCodePicker } from '../components/CountryCodePicker';
import { Icon } from '../components/Icon';
import { RoundButton } from '../components/RoundButton';
import type { RootStackParamList } from '../navigation';
import { useProfile } from '../ProfileContext';
import { colors, fonts, radius, spacing } from '../theme';

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const GENDERS = ['male', 'female', 'undisclosed'] as const;

type Props = NativeStackScreenProps<RootStackParamList, 'EditProfile'>;

export function EditProfileScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { text } = useBookingLanguage();
  const { profile, saveProfile } = useProfile();
  const [form, setForm] = useState(profile);

  const set = (changes: Partial<typeof form>) =>
    setForm(current => ({ ...current, ...changes }));

  const errors = {
    fullName: form.fullName.trim().length < 2 ? text.nameError : undefined,
    phone: isPhone(form.phone) ? undefined : text.phoneError,
    email:
      form.email.trim() === '' || isEmail(form.email)
        ? undefined
        : text.emailError,
    birthDate:
      form.birthDate === '' || isBirthDate(form.birthDate)
        ? undefined
        : text.birthError,
  };
  const valid = Object.values(errors).every(error => error === undefined);
  const changed = JSON.stringify(form) !== JSON.stringify(profile);
  const country =
    COUNTRIES.find(item => item.code === form.countryCode) ?? COUNTRIES[0];

  const choosePhoto = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      maxWidth: 1024,
      maxHeight: 1024,
      selectionLimit: 1,
    });
    const photo = result.assets?.[0];
    if (result.errorCode) {
      Alert.alert(text.changePhoto, text.photoFailed);
    } else if (photo?.uri) {
      if (
        (photo.fileSize ?? 0) > MAX_PHOTO_BYTES ||
        (photo.type && !PHOTO_TYPES.includes(photo.type))
      ) {
        Alert.alert(text.changePhoto, text.photoHint);
      } else {
        set({ photoUri: photo.uri });
      }
    }
  };

  const leave = () => {
    if (!changed) {
      navigation.goBack();
      return;
    }
    Alert.alert(text.discardTitle, undefined, [
      { text: text.keepEditing, style: 'cancel' },
      { text: text.discard, style: 'destructive', onPress: navigation.goBack },
    ]);
  };

  const save = () => {
    saveProfile({ ...form, fullName: form.fullName.trim() });
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.md },
        ]}
      >
        <View style={styles.row}>
          <RoundButton icon="back" label="Go back" onPress={leave} />
          <View style={styles.flex}>
            <Text style={styles.title} accessibilityRole="header">
              {text.editProfile}
            </Text>
            <Text style={styles.caption}>{text.editHint}</Text>
          </View>
          <LanguageToggle />
        </View>

        <Card style={[styles.stack, styles.centered]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={text.changePhoto}
            onPress={choosePhoto}
          >
            <Avatar uri={form.photoUri} size={96} />
            <View style={styles.camera}>
              <Icon name="camera" size={16} color={colors.onPrimary} />
            </View>
          </Pressable>
          <View style={styles.row}>
            <Pressable
              accessibilityRole="button"
              onPress={choosePhoto}
              style={[styles.photoButton, styles.photoButtonGold]}
            >
              <Text style={styles.goldLabel}>{text.changePhoto}</Text>
            </Pressable>
            {form.photoUri !== null && (
              <Pressable
                accessibilityRole="button"
                onPress={() => set({ photoUri: null })}
                style={styles.photoButton}
              >
                <Text style={styles.mutedLabel}>{text.removePhoto}</Text>
              </Pressable>
            )}
          </View>
          <Text style={styles.caption}>{text.photoHint}</Text>
        </Card>

        <Card style={styles.stack}>
          <Text style={styles.heading}>{text.personal}</Text>

          <Field
            label={text.fullName}
            required
            error={errors.fullName}
            value={form.fullName}
            onChangeText={fullName => set({ fullName })}
            autoCapitalize="words"
          />
          <Field
            label={text.phoneNumber}
            required
            // Only the number on record has been verified.
            verified={
              form.phone === profile.phone &&
              form.countryCode === profile.countryCode
                ? text.verified
                : undefined
            }
            error={errors.phone}
            value={form.phone}
            onChangeText={phone => set({ phone })}
            keyboardType="phone-pad"
            prefix={
              <View style={styles.country}>
                <CountryCodePicker
                  value={country}
                  onChange={item => set({ countryCode: item.code })}
                />
              </View>
            }
          />
          <Field
            label={text.emailAddress}
            verified={form.email === profile.email ? text.verified : undefined}
            error={errors.email}
            value={form.email}
            onChangeText={email => set({ email })}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Field
            label={text.birthDate}
            optional={text.optional}
            error={errors.birthDate}
            value={form.birthDate}
            onChangeText={birthDate => set({ birthDate })}
            placeholder="MM/DD/YYYY"
            keyboardType="numbers-and-punctuation"
          />

          <Text style={styles.label}>
            {text.gender} <Text style={styles.caption}>({text.optional})</Text>
          </Text>
          <View style={styles.row}>
            {GENDERS.map(gender => {
              const active = form.gender === gender;
              return (
                <Pressable
                  key={gender}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => set({ gender: active ? null : gender })}
                  style={[styles.gender, active && styles.genderActive]}
                >
                  <Text style={active ? styles.goldLabel : styles.mutedLabel}>
                    {text.genders[gender]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <Card style={styles.stack}>
          <Text style={styles.heading}>
            {text.aboutMe} <Text style={styles.caption}>({text.optional})</Text>
          </Text>
          <TextInput
            value={form.about}
            onChangeText={about => set({ about })}
            multiline
            maxLength={200}
            accessibilityLabel={text.aboutMe}
            placeholderTextColor={colors.outline}
            selectionColor={colors.primary}
            style={[styles.input, styles.about]}
          />
          <Text style={styles.caption}>{text.aboutHint}</Text>
        </Card>
      </ScrollView>

      <View
        style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}
      >
        <View style={styles.cancel}>
          <Button label={text.cancel} variant="outline" onPress={leave} />
        </View>
        <View style={styles.flex}>
          <Button
            label={text.saveChanges}
            disabled={!valid || !changed}
            onPress={save}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

type FieldProps = ComponentProps<typeof TextInput> & {
  label: string;
  required?: boolean;
  optional?: string;
  verified?: string;
  error?: string;
  prefix?: React.ReactNode;
};

function Field({
  label,
  required,
  optional,
  verified,
  error,
  prefix,
  ...input
}: FieldProps) {
  return (
    <View style={styles.field}>
      <View style={styles.spread}>
        <Text style={styles.label}>
          {label}
          {required && <Text style={styles.star}> *</Text>}
          {optional !== undefined && (
            <Text style={styles.caption}> ({optional})</Text>
          )}
        </Text>
        {verified !== undefined && (
          <Text style={styles.verified}>{verified}</Text>
        )}
      </View>
      <View style={styles.row}>
        {prefix}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.outline}
          selectionColor={colors.primary}
          style={[
            styles.input,
            styles.flex,
            error !== undefined && styles.invalid,
          ]}
          {...input}
        />
      </View>
      {error !== undefined && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  spread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stack: { gap: spacing.sm + 4 },
  centered: { alignItems: 'center' },
  content: {
    gap: spacing.md,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.lg,
  },
  title: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 22,
  },
  heading: {
    color: colors.onSurface,
    fontFamily: fonts.label,
    fontSize: 18,
  },
  label: { color: colors.onSurface, fontFamily: fonts.label, fontSize: 14 },
  caption: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
  },
  goldLabel: { color: colors.primary, fontFamily: fonts.label, fontSize: 14 },
  mutedLabel: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.label,
    fontSize: 14,
  },
  camera: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  photoButton: {
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm + 4,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  photoButtonGold: { borderColor: colors.primary },
  field: { gap: spacing.xs + 2 },
  star: { color: colors.primary },
  verified: {
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.success,
    color: colors.success,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  country: {
    minHeight: 46,
    justifyContent: 'center',
    paddingLeft: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  input: {
    minHeight: 46,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
    color: colors.onSurface,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  invalid: { borderColor: colors.error },
  error: { color: colors.error, fontFamily: fonts.body, fontSize: 12 },
  gender: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  genderActive: { borderColor: colors.primary },
  about: { minHeight: 88, textAlignVertical: 'top' },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  cancel: { width: 108 },
});

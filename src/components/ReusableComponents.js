import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { useTheme } from '../context/AppContext';

export function CustomButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
}) {
  const { theme } = useTheme();

  let bg = theme.primary;
  let borderColor = theme.primary;
  let color = theme.primaryText;

  if (variant === 'outline') {
    bg = theme.surface;
    borderColor = theme.border;
    color = theme.text;
  } else if (variant === 'gold') {
    bg = theme.accent;
    borderColor = theme.accent;
    color = '#FFFFFF';
  } else if (variant === 'danger') {
    bg = theme.danger;
    borderColor = theme.danger;
    color = '#FFFFFF';
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.82}
      style={[
        styles.btn,
        {
          backgroundColor: bg,
          borderColor,
          opacity: disabled ? 0.55 : 1,
        },
        style,
      ]}
    >
      <Text style={[styles.btnText, { color }]} numberOfLines={1}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

export function CustomInput({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  secureTextEntry = false,
}) {
  const { theme } = useTheme();
  const [showPassword, setShowPassword] = useState(false);

  const isSecureField = Boolean(secureTextEntry);
  const actualSecureTextEntry = isSecureField && !showPassword;

  return (
    <View style={styles.inputGroup}>
      {label ? (
        <Text style={[styles.inputLabel, { color: theme.textMuted }]}>{label}</Text>
      ) : null}

      <View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: theme.inputBg,
            borderColor: theme.border,
          },
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.textMuted}
          keyboardType={keyboardType}
          secureTextEntry={actualSecureTextEntry}
          style={[
            styles.inputField,
            {
              color: theme.text,
            },
          ]}
        />

        {isSecureField ? (
          <TouchableOpacity
            onPress={() => setShowPassword((prev) => !prev)}
            activeOpacity={0.75}
            style={[
              styles.eyeBtn,
              {
                backgroundColor: theme.surfaceSoft,
                borderColor: theme.border,
              },
            ]}
            accessibilityLabel={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
          >
            <Text style={[styles.eyeSymbol, { color: theme.primaryDark }]}>
              {showPassword ? '●' : '◎'}
            </Text>
            <Text style={[styles.eyeLabel, { color: theme.text }]}>
              {showPassword ? 'Tutup' : 'Lihat'}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

export function CardItem({
  title,
  subtitle,
  meta,
  badge,
  imageUri,
  onPress,
  footer,
}) {
  const { theme } = useTheme();

  const normalized = String(badge || '').toLowerCase();
  let badgeBg = theme.warningSoft;
  let badgeColor = theme.warning;
  if (normalized === 'diterima' || normalized === 'selesai') {
    badgeBg = theme.successSoft;
    badgeColor = theme.success;
  } else if (normalized === 'ditolak') {
    badgeBg = theme.dangerSoft;
    badgeColor = theme.danger;
  }

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          boxShadow: '0px 6px 18px rgba(28, 36, 33, 0.05)',
        },
      ]}
    >
      {imageUri ? (
        <Image
          source={{ uri: imageUri }}
          style={[styles.cardCover, { backgroundColor: theme.surfaceSoft }]}
          resizeMode="cover"
        />
      ) : null}

      <View style={styles.cardBody}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>{title}</Text>
          {badge ? (
            <View style={[styles.badge, { backgroundColor: badgeBg }]}>
              <Text style={[styles.badgeText, { color: badgeColor }]}>{badge}</Text>
            </View>
          ) : null}
        </View>

        {subtitle ? (
          <Text style={[styles.cardSub, { color: theme.textMuted }]}>{subtitle}</Text>
        ) : null}

        {meta ? (
          <View style={[styles.metaBox, { backgroundColor: theme.surfaceSoft }]}>
            <Text style={[styles.cardMeta, { color: theme.primaryDark }]}>{meta}</Text>
          </View>
        ) : null}

        {onPress ? (
          <CustomButton
            title="Lihat Detail & Peta Tracking"
            variant="outline"
            onPress={onPress}
            style={{ marginTop: 12 }}
          />
        ) : null}

        {footer ? <View style={{ marginTop: 12 }}>{footer}</View> : null}
      </View>
    </View>
  );
}

export function TopBar({ title, subtitle, onBack, rightTitle, onRightPress }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <View
      style={[
        styles.topBar,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          boxShadow: '0px 4px 14px rgba(28, 36, 33, 0.04)',
        },
      ]}
    >
      <View style={styles.topLeft}>
        {onBack ? (
          <TouchableOpacity onPress={onBack} style={styles.pillBtn}>
            <Text style={[styles.pillText, { color: theme.primaryDark }]}>← Kembali</Text>
          </TouchableOpacity>
        ) : (
          <View style={[styles.brandBadge, { backgroundColor: theme.accentSoft }]}>
            <Text style={[styles.brandTag, { color: theme.accent }]}>LAUNDRYGO ATELIER</Text>
          </View>
        )}
        <View>
          <Text style={[styles.topTitle, { color: theme.text }]}>{title}</Text>
          {subtitle ? (
            <Text style={[styles.topSubtitle, { color: theme.textMuted }]}>{subtitle}</Text>
          ) : null}
        </View>
      </View>

      <View style={styles.topActions}>
        <TouchableOpacity
          onPress={toggleTheme}
          style={[styles.pillBtn, { backgroundColor: theme.surfaceSoft }]}
        >
          <Text style={[styles.pillText, { color: theme.text }]}>
            {theme.mode === 'light' ? 'Mode Gelap' : 'Mode Terang'}
          </Text>
        </TouchableOpacity>
        {rightTitle && onRightPress ? (
          <TouchableOpacity
            onPress={onRightPress}
            style={[styles.pillBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={[styles.pillText, { color: theme.primaryText }]}>{rightTitle}</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 18,
    borderWidth: 1,
  },
  topLeft: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
  },
  brandBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  brandTag: {
    fontWeight: '700',
    fontSize: 11,
    letterSpacing: 1.1,
  },
  topTitle: {
    fontWeight: '700',
    fontSize: 18,
  },
  topSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pillBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  pillText: {
    fontWeight: '600',
    fontSize: 12,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardCover: {
    width: '100%',
    height: 150,
  },
  cardBody: {
    padding: 18,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  cardSub: {
    fontSize: 13,
    marginTop: 6,
    lineHeight: 20,
  },
  metaBox: {
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  cardMeta: {
    fontSize: 13,
    fontWeight: '700',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  inputGroup: {
    marginTop: 12,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingRight: 8,
  },
  inputField: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  eyeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  eyeSymbol: {
    fontSize: 13,
    fontWeight: '700',
  },
  eyeLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  btn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    fontWeight: '700',
    fontSize: 14,
  },
});
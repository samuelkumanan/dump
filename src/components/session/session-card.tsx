import { View, Text, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { colors, slotCardColors, slotColors, slotLabels, slotIcons, slotSubtitles } from '@/theme/colors';
import { lightHaptic } from '@/lib/haptics';
import type { Session } from '@/lib/types';

interface SessionCardProps {
  session: Session;
}

const statusConfig: Record<string, { label: string; icon: string }> = {
  pending: { label: 'Bereit', icon: 'arrow.right' },
  active: { label: 'Aktiv', icon: 'waveform' },
  completed: { label: 'Erledigt', icon: 'checkmark' },
  skipped: { label: 'Uebersprungen', icon: 'forward.fill' },
};

export function SessionCard({ session }: SessionCardProps) {
  const router = useRouter();
  const cardBg = slotCardColors[session.slot];
  const accentColor = slotColors[session.slot];
  const slotLabel = slotLabels[session.slot];
  const slotIcon = slotIcons[session.slot];
  const subtitle = slotSubtitles[session.slot];
  const isCompleted = session.status === 'completed';
  const isPending = session.status === 'pending';
  const status = statusConfig[session.status];

  function handlePress() {
    lightHaptic();
    if (isPending) {
      router.push(`/session/${session.slot}?sessionId=${session.id}`);
    } else if (isCompleted) {
      router.push(`/results/${session.id}`);
    }
  }

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => ({
        opacity: pressed ? 0.85 : 1,
        transform: [{ scale: pressed ? 0.98 : 1 }],
      })}
    >
      <View
        style={{
          backgroundColor: cardBg,
          borderRadius: 24,
          borderCurve: 'continuous',
          padding: 20,
          gap: 16,
        }}
      >
        {/* Top row: Icon + Status */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              borderCurve: 'continuous',
              backgroundColor: 'rgba(255,255,255,0.6)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Image
              source={{ uri: `sf:${slotIcon}` }}
              style={{ width: 22, height: 22, tintColor: accentColor }}
            />
          </View>

          {isCompleted && (
            <View
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: colors.success,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Image
                source={{ uri: 'sf:checkmark' }}
                style={{ width: 13, height: 13, tintColor: '#FFFFFF' }}
              />
            </View>
          )}
        </View>

        {/* Title + Subtitle */}
        <View style={{ gap: 4 }}>
          <Text
            style={{
              fontSize: 20,
              fontWeight: '700',
              color: colors.foreground,
              letterSpacing: -0.3,
            }}
          >
            {slotLabel}
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: colors.foreground + 'AA',
              fontWeight: '400',
            }}
          >
            {isCompleted
              ? 'Tippen um Ergebnisse zu sehen'
              : isPending
                ? subtitle
                : status.label}
          </Text>
        </View>

        {/* Bottom: status pill */}
        <View style={{ flexDirection: 'row' }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: 'rgba(255,255,255,0.5)',
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 20,
              borderCurve: 'continuous',
            }}
          >
            <Image
              source={{ uri: `sf:${status.icon}` }}
              style={{ width: 12, height: 12, tintColor: colors.foreground + '99' }}
            />
            <Text
              style={{
                fontSize: 13,
                fontWeight: '500',
                color: colors.foreground + '99',
              }}
            >
              {status.label}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

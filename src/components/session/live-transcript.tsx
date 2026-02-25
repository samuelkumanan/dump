import { useRef, useEffect } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { colors } from '@/theme/colors';

interface LiveTranscriptProps {
  finalizedText: string;
  partialText: string;
}

export function LiveTranscript({ finalizedText, partialText }: LiveTranscriptProps) {
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [finalizedText, partialText]);

  const hasContent = finalizedText.length > 0 || partialText.length > 0;

  return (
    <View
      style={{
        flex: 1,
        borderRadius: 20,
        borderCurve: 'continuous',
        backgroundColor: 'rgba(255,255,255,0.6)',
        overflow: 'hidden',
      }}
    >
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={{
          padding: 18,
          flexGrow: 1,
        }}
      >
        {hasContent ? (
          <Text
            selectable
            style={{
              fontSize: 16,
              lineHeight: 26,
              color: colors.foreground,
            }}
          >
            {finalizedText}
            {partialText.length > 0 && (
              <Text style={{ color: colors.mutedForeground }}>{partialText}</Text>
            )}
          </Text>
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Text
              style={{
                fontSize: 15,
                color: colors.mutedForeground,
                textAlign: 'center',
                lineHeight: 24,
              }}
            >
              Sprich einfach drauf los...{'\n'}Dein Text erscheint hier.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

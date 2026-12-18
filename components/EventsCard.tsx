import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { EventItem, formatEventDate, truncate } from './EventsUtils';
import { COLORS, SPACING } from '../constants/theme';

const DESCRIPTION_SNIPPET_LENGTH = 140;

interface EventsCardProps {
  event: EventItem;
}

export default function EventsCard({ event }: EventsCardProps) {
  const hasLink = event.source_url.length > 0;

  const handlePress = () => {
    if (!hasLink) return;
    Linking.openURL(event.source_url).catch(() => {});
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={!hasLink}
      style={({ pressed }) => [styles.card, pressed && hasLink && styles.cardPressed]}
    >
      <View style={styles.dateRow}>
        <Text style={styles.date}>{formatEventDate(event.date)}</Text>
      </View>
      <Text style={styles.title}>{event.title}</Text>
      {event.location.length > 0 && (
        <Text style={styles.location} numberOfLines={1}>
          {event.location}
        </Text>
      )}
      {event.description.length > 0 && (
        <Text style={styles.description} numberOfLines={3}>
          {truncate(event.description, DESCRIPTION_SNIPPET_LENGTH)}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginHorizontal: SPACING.lg,
    marginVertical: 6,
  },
  cardPressed: {
    opacity: 0.78,
  },
  dateRow: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 122, 89, 0.14)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginBottom: 8,
  },
  date: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: 0.2,
  },
  title: {
    fontSize: 16.5,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  location: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 6,
  },
  description: {
    fontSize: 13.5,
    color: COLORS.textSubtle,
    lineHeight: 19,
  },
});

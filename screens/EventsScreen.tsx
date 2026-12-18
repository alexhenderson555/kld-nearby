import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import EventsCard from '../components/EventsCard';
import { EventItem, sortUpcoming } from '../components/EventsUtils';
import eventsData from '../assets/events.json';
import { COLORS, SPACING } from '../constants/theme';

export default function EventsScreen() {
  const events = useMemo(() => sortUpcoming(eventsData as EventItem[]), []);

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={events.length === 0 && styles.emptyContent}
      data={events}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => <EventsCard event={item} />}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Ближайших событий пока нет</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  emptyContent: {
    flexGrow: 1,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  emptyText: {
    fontSize: 15,
    color: COLORS.textMuted,
  },
});

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getHistory, clearHistory, formatRelativeDate } from '../services/history';
import { HistoryItem } from '../services/api';
import { VerdictBadge, EmptyState } from '../components';
import { Colors, Spacing, Radius, Verdict, getScoreColor } from '../theme';

type Filter = 'ALL' | Verdict;

const FILTERS: { key: Filter; label: string; color: string }[] = [
  { key: 'ALL', label: 'Tout', color: Colors.text2 },
  { key: 'FAKE', label: 'Fake', color: Colors.fake },
  { key: 'DOUBTFUL', label: 'Douteux', color: Colors.doubtful },
  { key: 'RELIABLE', label: 'Fiable', color: Colors.reliable },
];

export default function HistoryScreen() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [filter, setFilter] = useState<Filter>('ALL');
  const [search, setSearch] = useState('');

  useFocusEffect(
    useCallback(() => {
      getHistory().then(setHistory);
    }, [])
  );

  const handleClear = () => {
    Alert.alert('Effacer l\'historique', 'Cette action est irréversible.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Effacer',
        style: 'destructive',
        onPress: async () => {
          await clearHistory();
          setHistory([]);
        },
      },
    ]);
  };

  const filtered = history.filter(item => {
    const matchFilter = filter === 'ALL' || item.response.verdict === filter;
    const matchSearch =
      !search ||
      item.text?.toLowerCase().includes(search.toLowerCase()) ||
      item.platform?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const getFilterCount = (f: Filter) =>
    f === 'ALL' ? history.length : history.filter(h => h.response.verdict === f).length;

  const renderItem = ({ item }: { item: HistoryItem }) => (
    <View style={styles.histItem}>
      <View style={styles.histTop}>
        <VerdictBadge verdict={item.response.verdict} size="sm" />
        <Text style={styles.histPlatform}>{item.platform}</Text>
        <Text style={styles.histDate}>{formatRelativeDate(item.timestamp)}</Text>
      </View>
      <Text style={styles.histText} numberOfLines={2}>
        {item.text ?? 'Analyse sans texte (image/URL)'}
      </Text>
      <View style={styles.histBottom}>
        <View style={styles.histBarWrap}>
          <View
            style={[
              styles.histBar,
              {
                width: `${item.response.score}%`,
                backgroundColor: getScoreColor(item.response.score),
              },
            ]}
          />
        </View>
        <Text style={[styles.histScore, { color: getScoreColor(item.response.score) }]}>
          {item.response.score}
        </Text>
      </View>
      {item.response.explanation ? (
        <Text style={styles.histExpl} numberOfLines={2}>
          {item.response.explanation}
        </Text>
      ) : null}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Historique</Text>
        {history.length > 0 && (
          <TouchableOpacity onPress={handleClear}>
            <Text style={styles.clearBtn}>Effacer</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Rechercher..."
            placeholderTextColor={Colors.text3}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Text style={styles.clearSearch}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filterRow}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f.key}
            style={[
              styles.filterPill,
              filter === f.key && {
                borderColor: f.color,
                backgroundColor: f.color + '18',
              },
            ]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.filterText, filter === f.key && { color: f.color }]}>
              {f.label}
            </Text>
            {history.length > 0 && (
              <View style={[styles.filterBadge, { backgroundColor: f.color + '25' }]}>
                <Text style={[styles.filterBadgeText, { color: f.color }]}>
                  {getFilterCount(f.key)}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState
          title={search ? 'Aucun résultat' : 'Historique vide'}
          subtitle={
            search
              ? `Aucune analyse pour "${search}"`
              : 'Tes analyses apparaîtront ici après chaque vérification.'
          }
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },

  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  title: { fontSize: 28, fontWeight: '800', color: Colors.text },
  clearBtn: { fontSize: 14, color: Colors.fake },

  searchWrap: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.md },
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.bg2, borderWidth: 1,
    borderColor: Colors.border, borderRadius: Radius.lg,
    paddingHorizontal: 14, gap: Spacing.sm,
  },
  searchIcon: { fontSize: 16 },
  searchInput: {
    flex: 1, paddingVertical: 12,
    color: Colors.text, fontSize: 14,
  },
  clearSearch: { fontSize: 14, color: Colors.text3, padding: 4 },

  filterRow: {
    flexDirection: 'row', gap: Spacing.sm,
    paddingHorizontal: Spacing.lg, marginBottom: Spacing.md,
  },
  filterPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1, borderColor: Colors.border,
    backgroundColor: Colors.bg2,
  },
  filterText: { fontSize: 12, fontWeight: '600', color: Colors.text3 },
  filterBadge: { paddingHorizontal: 5, paddingVertical: 1, borderRadius: 8 },
  filterBadgeText: { fontSize: 10, fontWeight: '700' },

  list: { paddingHorizontal: Spacing.lg, paddingBottom: 40, gap: Spacing.md },

  histItem: {
    backgroundColor: Colors.bg2, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.lg, gap: Spacing.sm,
  },
  histTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  histPlatform: { flex: 1, fontSize: 12, color: Colors.text3 },
  histDate: { fontSize: 11, color: Colors.text3 },
  histText: { fontSize: 13, color: Colors.text2, lineHeight: 20 },
  histBottom: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  histBarWrap: { flex: 1, height: 4, backgroundColor: Colors.bg4, borderRadius: 2, overflow: 'hidden' },
  histBar: { height: '100%', borderRadius: 2 },
  histScore: { fontSize: 16, fontWeight: '800', minWidth: 28, textAlign: 'right' },
  histExpl: { fontSize: 12, color: Colors.text3, lineHeight: 18 },
});

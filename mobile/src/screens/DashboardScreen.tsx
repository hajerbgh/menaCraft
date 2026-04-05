import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getStats, getHistory } from '../services/history';
import { HistoryItem } from '../services/api';
import { VerdictBadge, SectionHeader, StatCard } from '../components';
import { Colors, Spacing, Radius, getScoreColor } from '../theme';

const MAX_BAR_HEIGHT = 70;

const ENGINES = [
  { name: 'LLaMA3-8B via Groq', desc: 'Analyse sémantique du contenu texte', color: Colors.accent, tag: 'Texte' },
  { name: 'CLIP ViT-L/14', desc: 'Cohérence image / légende', color: Colors.blue, tag: 'Vision' },
  { name: 'Hive Moderation', desc: 'Détection deepfake & manipulation', color: Colors.doubtful, tag: 'Deepfake' },
  { name: 'Source Checker', desc: 'Vérification domaine & ancienneté compte', color: Colors.text2, tag: 'Source' },
];

export default function DashboardScreen({ navigation }: any) {
  const [stats, setStats] = useState<any>(null);
  const [recents, setRecents] = useState<HistoryItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const [s, h] = await Promise.all([getStats(), getHistory()]);
    setStats(s);
    setRecents(h.slice(0, 5));
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const maxDay = stats ? Math.max(...stats.days.map((d: any) => d.count), 1) : 1;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Vue d'ensemble</Text>
        <Text style={styles.subtitle}>Toutes tes analyses</Text>
      </View>

      {/* Stats grid */}
      <View style={styles.statsGrid}>
        <StatCard value={stats?.total ?? '0'} label="Analyses" />
        <StatCard value={stats?.fakes ?? '0'} label="Fakes détectés" color={Colors.fake} />
        <StatCard value={stats ? `${stats.fakeRate}%` : '0%'} label="Taux de fake" color={Colors.doubtful} />
        <StatCard value="3 IA" label="Moteurs actifs" color={Colors.accent} />
      </View>

      {/* Repartition */}
      {stats && stats.total > 0 && (
        <View style={styles.card}>
          <SectionHeader title="Répartition" />
          {[
            { key: 'fakes', label: 'FAKE', color: Colors.fake },
            { key: 'doubtful', label: 'DOUTEUX', color: Colors.doubtful },
            { key: 'reliable', label: 'FIABLE', color: Colors.reliable },
          ].map(row => (
            <View key={row.key} style={styles.repartRow}>
              <Text style={[styles.repartLabel, { color: row.color }]}>{row.label}</Text>
              <View style={styles.repartBarWrap}>
                <View
                  style={[
                    styles.repartBar,
                    {
                      width: `${((stats[row.key] / stats.total) * 100)}%`,
                      backgroundColor: row.color,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.repartCount, { color: row.color }]}>{stats[row.key]}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Bar chart */}
      {stats && (
        <View style={styles.card}>
          <SectionHeader title="7 derniers jours" />
          <View style={styles.barChart}>
            {stats.days.map((day: any, i: number) => {
              const h = day.count > 0
                ? Math.max((day.count / maxDay) * MAX_BAR_HEIGHT, 8)
                : 4;
              return (
                <View key={i} style={styles.barCol}>
                  {day.count > 0 && (
                    <Text style={styles.barCount}>{day.count}</Text>
                  )}
                  <View
                    style={[
                      styles.bar,
                      { height: h, opacity: day.count > 0 ? 1 : 0.25 },
                    ]}
                  />
                  <Text style={styles.barDay}>{day.label}</Text>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {/* Recents */}
      <View style={styles.card}>
        <SectionHeader
          title="Récentes"
          action="Tout voir"
          onAction={() => navigation.navigate('Historique')}
        />
        {recents.length === 0 ? (
          <View style={styles.emptyRecent}>
            <Text style={styles.emptyText}>Aucune analyse pour l'instant.</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Analyser')}>
              <Text style={styles.emptyCta}>Lancer une analyse →</Text>
            </TouchableOpacity>
          </View>
        ) : (
          recents.map(item => (
            <View key={item.id} style={styles.recentItem}>
              <VerdictBadge verdict={item.response.verdict} size="sm" />
              <View style={styles.recentContent}>
                <Text style={styles.recentText} numberOfLines={1}>
                  {item.text ?? 'Analyse image'}
                </Text>
                <Text style={styles.recentMeta}>
                  {item.platform}
                </Text>
              </View>
              <Text style={[styles.recentScore, { color: getScoreColor(item.response.score) }]}>
                {item.response.score}
              </Text>
            </View>
          ))
        )}
      </View>

      {/* Engines */}
      <View style={styles.card}>
        <SectionHeader title="Moteurs IA" />
        {ENGINES.map((e, i) => (
          <View key={i} style={[styles.engineRow, i > 0 && styles.engineRowBorder]}>
            <View style={[styles.engineDot, { backgroundColor: e.color }]} />
            <View style={styles.engineContent}>
              <Text style={styles.engineName}>{e.name}</Text>
              <Text style={styles.engineDesc}>{e.desc}</Text>
            </View>
            <View style={[styles.engineTag, { borderColor: e.color + '40' }]}>
              <Text style={[styles.engineTagText, { color: e.color }]}>{e.tag}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: Spacing.lg },
  header: { paddingTop: Spacing.md, marginBottom: Spacing.xl },
  title: { fontSize: 28, fontWeight: '800', color: Colors.text, marginBottom: 4 },
  subtitle: { fontSize: 14, color: Colors.text3 },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.lg },

  card: {
    backgroundColor: Colors.bg2,
    borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },

  repartRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.sm },
  repartLabel: { fontSize: 10, fontWeight: '700', width: 58, letterSpacing: 0.5 },
  repartBarWrap: { flex: 1, height: 6, backgroundColor: Colors.bg4, borderRadius: 3, overflow: 'hidden' },
  repartBar: { height: '100%', borderRadius: 3 },
  repartCount: { fontSize: 14, fontWeight: '800', width: 24, textAlign: 'right' },

  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: MAX_BAR_HEIGHT + 44,
    gap: 4,
  },
  barCol: { flex: 1, alignItems: 'center', gap: 4, justifyContent: 'flex-end' },
  bar: {
    width: '65%', maxWidth: 28,
    backgroundColor: Colors.accent,
    borderRadius: 4,
  },
  barDay: { fontSize: 10, color: Colors.text3 },
  barCount: { fontSize: 10, color: Colors.text2, fontWeight: '600' },

  recentItem: {
    flexDirection: 'row', alignItems: 'center',
    gap: Spacing.md, paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: Colors.border,
  },
  recentContent: { flex: 1, minWidth: 0 },
  recentText: { fontSize: 13, fontWeight: '500', color: Colors.text, marginBottom: 2 },
  recentMeta: { fontSize: 11, color: Colors.text3 },
  recentScore: { fontSize: 17, fontWeight: '800' },

  emptyRecent: { paddingVertical: Spacing.xl, alignItems: 'center', gap: 8 },
  emptyText: { fontSize: 14, color: Colors.text3 },
  emptyCta: { fontSize: 14, color: Colors.accent },

  engineRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.md },
  engineRowBorder: { borderTopWidth: 1, borderTopColor: Colors.border },
  engineDot: { width: 8, height: 8, borderRadius: 4 },
  engineContent: { flex: 1 },
  engineName: { fontSize: 13, fontWeight: '600', color: Colors.text, marginBottom: 2 },
  engineDesc: { fontSize: 11, color: Colors.text3 },
  engineTag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full, borderWidth: 1 },
  engineTagText: { fontSize: 10, fontWeight: '700' },
});

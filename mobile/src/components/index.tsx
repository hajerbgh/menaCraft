import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Colors, Spacing, Radius, Verdict, getVerdictColors } from '../theme';

export const VerdictBadge = ({ verdict, size = 'md' }: { verdict: Verdict; size?: 'sm'|'md'|'lg' }) => {
  const vc = getVerdictColors(verdict);
  const fontSize = size === 'sm' ? 10 : size === 'md' ? 12 : 14;
  const px = size === 'sm' ? 10 : size === 'md' ? 14 : 18;
  const py = size === 'sm' ? 3 : size === 'md' ? 5 : 8;
  return <View style={[styles.badge, { backgroundColor: vc.bg, borderColor: vc.border, paddingHorizontal: px, paddingVertical: py }]}><Text style={[styles.badgeText, { color: vc.color, fontSize }]}>{vc.label}</Text></View>;
};

export const ScoreBar = ({ score, verdict, height = 6, animated = true }: { score: number; verdict: Verdict; height?: number; animated?: boolean }) => {
  const vc = getVerdictColors(verdict);
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (animated) Animated.timing(anim, { toValue: score / 100, duration: 900, useNativeDriver: false }).start(); }, [score]);
  return <View style={[styles.barTrack, { height }]}><Animated.View style={[styles.barFill, { height, backgroundColor: vc.color, width: animated ? anim.interpolate({ inputRange: [0,1], outputRange: ['0%','100%'] }) : `${score}%` }]} /></View>;
};

export const ScoreCard = ({ score, verdict, explanation }: { score: number; verdict: Verdict; explanation: string }) => {
  const vc = getVerdictColors(verdict);
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.spring(anim, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }).start(); }, []);
  return <Animated.View style={[styles.scoreCard, { transform: [{ scale: anim }], opacity: anim }]}><View style={styles.scoreTop}><VerdictBadge verdict={verdict} size="lg" /><Text style={[styles.scoreNum, { color: vc.color }]}>{score}</Text></View><ScoreBar score={score} verdict={verdict} height={8} /><Text style={styles.scoreExpl}>{explanation}</Text></Animated.View>;
};

export const AxisPill = ({ label, score }: { label: string; score: number }) => {
  const verdict: Verdict = score >= 75 ? 'RELIABLE' : score >= 40 ? 'DOUBTFUL' : 'FAKE';
  const vc = getVerdictColors(verdict);
  return <View style={styles.axisPill}><Text style={styles.axisLabel}>{label}</Text><Text style={[styles.axisScore, { color: vc.color }]}>{score}</Text><ScoreBar score={score} verdict={verdict} height={3} animated={false} /></View>;
};

export const PrimaryButton = ({ label, onPress, loading, disabled }: { label: string; onPress: () => void; loading?: boolean; disabled?: boolean }) => (
  <TouchableOpacity style={[styles.primaryBtn, (disabled||loading) && styles.primaryBtnDisabled]} onPress={onPress} disabled={disabled||loading} activeOpacity={0.85}>
    {loading ? <ActivityIndicator color={Colors.bg} size="small" /> : <Text style={styles.primaryBtnText}>{label}</Text>}
  </TouchableOpacity>
);

export const SectionHeader = ({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) => (
  <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>{title}</Text>{action && <TouchableOpacity onPress={onAction}><Text style={styles.sectionAction}>{action}</Text></TouchableOpacity>}</View>
);

export const StatCard = ({ value, label, color = Colors.text }: { value: string|number; label: string; color?: string }) => (
  <View style={styles.statCard}><Text style={[styles.statValue, { color }]}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>
);

export const EmptyState = ({ title, subtitle }: { title: string; subtitle: string }) => (
  <View style={styles.emptyState}><View style={styles.emptyIcon}><Text style={{ fontSize: 28 }}>🔍</Text></View><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.emptySubtitle}>{subtitle}</Text></View>
);

const styles = StyleSheet.create({
  badge: { borderRadius: Radius.full, borderWidth: 1, alignSelf: 'flex-start' },
  badgeText: { fontWeight: '700', letterSpacing: 0.5 },
  barTrack: { backgroundColor: Colors.bg4, borderRadius: 4, overflow: 'hidden' },
  barFill: { borderRadius: 4 },
  scoreCard: { backgroundColor: Colors.bg3, borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.border, padding: Spacing.xl, marginTop: Spacing.lg, gap: Spacing.md },
  scoreTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  scoreNum: { fontSize: 56, fontWeight: '800', lineHeight: 60 },
  scoreExpl: { fontSize: 13, color: Colors.text2, backgroundColor: Colors.bg4, borderRadius: Radius.md, padding: Spacing.md, lineHeight: 20 },
  axisPill: { flex: 1, backgroundColor: Colors.bg4, borderRadius: Radius.md, padding: Spacing.md, gap: Spacing.xs },
  axisLabel: { fontSize: 10, color: Colors.text3, textTransform: 'uppercase', letterSpacing: 0.8 },
  axisScore: { fontSize: 22, fontWeight: '800' },
  primaryBtn: { backgroundColor: Colors.accent, borderRadius: Radius.lg, paddingVertical: 16, alignItems: 'center', justifyContent: 'center' },
  primaryBtnDisabled: { opacity: 0.5 },
  primaryBtnText: { fontSize: 16, fontWeight: '700', color: Colors.bg },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md },
  sectionTitle: { fontSize: 11, color: Colors.text3, textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: '600' },
  sectionAction: { fontSize: 13, color: Colors.accent },
  statCard: { flex: 1, backgroundColor: Colors.bg2, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border, padding: Spacing.lg, minWidth: '45%' },
  statValue: { fontSize: 30, fontWeight: '800', marginBottom: Spacing.xs },
  statLabel: { fontSize: 12, color: Colors.text3 },
  emptyState: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: Spacing.xxxl },
  emptyIcon: { width: 64, height: 64, borderRadius: 20, backgroundColor: Colors.bg3, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.lg, borderWidth: 1, borderColor: Colors.border },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm, textAlign: 'center' },
  emptySubtitle: { fontSize: 14, color: Colors.text2, textAlign: 'center', lineHeight: 22 },
});
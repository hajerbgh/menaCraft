import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Animated,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { Colors, Spacing, Radius, Verdict, getVerdictColors } from '../theme';

/* ─── Verdict Badge ─────────────────────────────────────────────── */
export const VerdictBadge = ({
  verdict, size = 'md',
}: { verdict: Verdict; size?: 'sm' | 'md' | 'lg' }) => {
  const vc = getVerdictColors(verdict);
  const fontSize = size === 'sm' ? 10 : size === 'md' ? 12 : 15;
  const px = size === 'sm' ? 10 : size === 'md' ? 14 : 20;
  const py = size === 'sm' ? 3  : size === 'md' ? 5  : 10;
  return (
    <View style={[s.badge, { backgroundColor: vc.bg, borderColor: vc.border, paddingHorizontal: px, paddingVertical: py }]}>
      <Text style={[s.badgeText, { color: vc.color, fontSize }]}>{vc.label}</Text>
    </View>
  );
};

/* ─── Score Bar ─────────────────────────────────────────────────── */
export const ScoreBar = ({
  score, verdict, height = 6, animated = true,
}: { score: number; verdict: Verdict; height?: number; animated?: boolean }) => {
  const vc = getVerdictColors(verdict);
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (animated)
      Animated.timing(anim, { toValue: score / 100, duration: 900, useNativeDriver: false }).start();
  }, [score]);
  return (
    <View style={[s.barTrack, { height }]}>
      <Animated.View style={[s.barFill, {
        height, backgroundColor: vc.color,
        width: animated
          ? anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] })
          : `${score}%`,
      }]} />
    </View>
  );
};

/* ─── Confidence Pill ───────────────────────────────────────────── */
export const ConfidencePill = ({ confidence }: { confidence: string }) => {
  const color = confidence === 'high' ? Colors.reliable
    : confidence === 'medium' ? Colors.doubtful
    : Colors.text3;
  return (
    <View style={[s.confPill, { borderColor: color }]}>
      <View style={[s.confDot, { backgroundColor: color }]} />
      <Text style={[s.confText, { color }]}>
        confiance {confidence}
      </Text>
    </View>
  );
};

/* ─── Content Type Badge ────────────────────────────────────────── */
const CT_META: Record<string, { icon: string; label: string }> = {
  text:  { icon: '📝', label: 'Texte' },
  image: { icon: '🖼', label: 'Image' },
  video: { icon: '🎬', label: 'Vidéo' },
  mixed: { icon: '🔀', label: 'Mixte' },
};
export const ContentTypeBadge = ({ contentType }: { contentType: string }) => {
  const meta = CT_META[contentType] ?? { icon: '📄', label: contentType };
  return (
    <View style={s.ctBadge}>
      <Text style={s.ctIcon}>{meta.icon}</Text>
      <Text style={s.ctText}>{meta.label}</Text>
    </View>
  );
};

/* ─── Score Card ────────────────────────────────────────────────── */
export const ScoreCard = ({
  score, verdict, explanation, confidence, contentType,
}: {
  score: number; verdict: Verdict; explanation: string;
  confidence?: string; contentType?: string;
}) => {
  const vc = getVerdictColors(verdict);
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, tension: 55, friction: 8, useNativeDriver: true }).start();
  }, []);
  const pct = Math.round(score * 100);
  return (
    <Animated.View style={[s.scoreCard, { borderColor: vc.border, transform: [{ scale: anim }], opacity: anim }]}>
      {/* Top row */}
      <View style={s.scoreTop}>
        <VerdictBadge verdict={verdict} size="lg" />
        <Text style={[s.scoreNum, { color: vc.color }]}>{pct}%</Text>
      </View>

      <ScoreBar score={pct} verdict={verdict} height={8} />

      {/* Meta row */}
      <View style={s.scoreMeta}>
        {confidence && <ConfidencePill confidence={confidence} />}
        {contentType && <ContentTypeBadge contentType={contentType} />}
      </View>

      <Text style={s.scoreExpl}>{explanation}</Text>
    </Animated.View>
  );
};

/* ─── Service Breakdown ─────────────────────────────────────────── */
const ENGINE_META: Record<string, { icon: string; label: string }> = {
  deepfake: { icon: '🤖', label: 'Deepfake / IA' },
  vision:   { icon: '👁',  label: 'Vision LLM' },
  reverse:  { icon: '🔍', label: 'Contexte image' },
  content:  { icon: '📝', label: 'Analyse contenu' },
  source:   { icon: '🌐', label: 'Source' },
};

export const ServiceBreakdown = ({
  serviceScores,
}: { serviceScores: Record<string, number> }) => {
  const entries = Object.entries(serviceScores);
  if (!entries.length) return null;
  return (
    <View style={s.breakdown}>
      <Text style={s.breakdownTitle}>Analyse par moteur</Text>
      {entries.map(([key, val]) => {
        const pct = Math.round(val * 100);
        const verdict: Verdict = pct >= 70 ? 'RELIABLE' : pct >= 40 ? 'DOUBTFUL' : 'FAKE';
        const vc = getVerdictColors(verdict);
        const meta = ENGINE_META[key] ?? { icon: '⚙', label: key };
        return (
          <View key={key} style={s.engineRow}>
            <Text style={s.engineIcon}>{meta.icon}</Text>
            <View style={s.engineBody}>
              <View style={s.engineTop}>
                <Text style={s.engineLabel}>{meta.label}</Text>
                <Text style={[s.enginePct, { color: vc.color }]}>{pct}%</Text>
              </View>
              <ScoreBar score={pct} verdict={verdict} height={4} />
            </View>
          </View>
        );
      })}
    </View>
  );
};

/* ─── Axis Pill (legacy small cards) ───────────────────────────── */
export const AxisPill = ({ label, score }: { label: string; score: number }) => {
  const verdict: Verdict = score >= 70 ? 'RELIABLE' : score >= 40 ? 'DOUBTFUL' : 'FAKE';
  const vc = getVerdictColors(verdict);
  return (
    <View style={s.axisPill}>
      <Text style={s.axisLabel}>{label}</Text>
      <Text style={[s.axisScore, { color: vc.color }]}>{score}</Text>
      <ScoreBar score={score} verdict={verdict} height={3} animated={false} />
    </View>
  );
};

/* ─── Primary Button ────────────────────────────────────────────── */
export const PrimaryButton = ({
  label, onPress, loading, disabled,
}: { label: string; onPress: () => void; loading?: boolean; disabled?: boolean }) => (
  <TouchableOpacity
    style={[s.primaryBtn, (disabled || loading) && s.primaryBtnDisabled]}
    onPress={onPress}
    disabled={disabled || loading}
    activeOpacity={0.85}
  >
    {loading
      ? <ActivityIndicator color={Colors.bg} size="small" />
      : <Text style={s.primaryBtnText}>{label}</Text>}
  </TouchableOpacity>
);

/* ─── Section Header ────────────────────────────────────────────── */
export const SectionHeader = ({
  title, action, onAction,
}: { title: string; action?: string; onAction?: () => void }) => (
  <View style={s.sectionHeader}>
    <Text style={s.sectionTitle}>{title}</Text>
    {action && <TouchableOpacity onPress={onAction}><Text style={s.sectionAction}>{action}</Text></TouchableOpacity>}
  </View>
);

/* ─── Stat Card ─────────────────────────────────────────────────── */
export const StatCard = ({
  value, label, color = Colors.text,
}: { value: string | number; label: string; color?: string }) => (
  <View style={s.statCard}>
    <Text style={[s.statValue, { color }]}>{value}</Text>
    <Text style={s.statLabel}>{label}</Text>
  </View>
);

/* ─── Empty State ───────────────────────────────────────────────── */
export const EmptyState = ({ title, subtitle }: { title: string; subtitle: string }) => (
  <View style={s.emptyState}>
    <View style={s.emptyIcon}><Text style={{ fontSize: 28 }}>🔍</Text></View>
    <Text style={s.emptyTitle}>{title}</Text>
    <Text style={s.emptySubtitle}>{subtitle}</Text>
  </View>
);

/* ─── Styles ────────────────────────────────────────────────────── */
const s = StyleSheet.create({
  badge:        { borderRadius: Radius.full, borderWidth: 1, alignSelf: 'flex-start' },
  badgeText:    { fontWeight: '700', letterSpacing: 0.5 },

  barTrack:     { backgroundColor: Colors.bg4, borderRadius: 4, overflow: 'hidden' },
  barFill:      { borderRadius: 4 },

  confPill:     { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  confDot:      { width: 6, height: 6, borderRadius: 3 },
  confText:     { fontSize: 11, fontWeight: '600' },

  ctBadge:      { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: Colors.bg4, borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  ctIcon:       { fontSize: 12 },
  ctText:       { fontSize: 11, color: Colors.text3, fontWeight: '600' },

  scoreCard:    { backgroundColor: Colors.bg2, borderRadius: Radius.xl, borderWidth: 1, padding: Spacing.xl, marginTop: Spacing.lg, gap: Spacing.md },
  scoreTop:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  scoreNum:     { fontSize: 52, fontWeight: '800', lineHeight: 56 },
  scoreMeta:    { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' },
  scoreExpl:    { fontSize: 13, color: Colors.text2, backgroundColor: Colors.bg4, borderRadius: Radius.md, padding: Spacing.md, lineHeight: 20 },

  breakdown:    { backgroundColor: Colors.bg2, borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.border, padding: Spacing.lg, marginTop: Spacing.md, gap: Spacing.md },
  breakdownTitle: { fontSize: 11, color: Colors.text3, textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: '600' },
  engineRow:    { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  engineIcon:   { fontSize: 18, width: 28 },
  engineBody:   { flex: 1, gap: 5 },
  engineTop:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  engineLabel:  { fontSize: 13, color: Colors.text2, fontWeight: '500' },
  enginePct:    { fontSize: 13, fontWeight: '800' },

  axisPill:     { flex: 1, backgroundColor: Colors.bg4, borderRadius: Radius.md, padding: Spacing.md, gap: Spacing.xs },
  axisLabel:    { fontSize: 10, color: Colors.text3, textTransform: 'uppercase', letterSpacing: 0.8 },
  axisScore:    { fontSize: 22, fontWeight: '800' },

  primaryBtn:         { backgroundColor: Colors.accent, borderRadius: Radius.lg, paddingVertical: 16, alignItems: 'center', justifyContent: 'center' },
  primaryBtnDisabled: { opacity: 0.5 },
  primaryBtnText:     { fontSize: 16, fontWeight: '700', color: Colors.bg },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md },
  sectionTitle:  { fontSize: 11, color: Colors.text3, textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: '600' },
  sectionAction: { fontSize: 13, color: Colors.accent },

  statCard:  { flex: 1, backgroundColor: Colors.bg2, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border, padding: Spacing.lg, minWidth: '45%' },
  statValue: { fontSize: 30, fontWeight: '800', marginBottom: Spacing.xs },
  statLabel: { fontSize: 12, color: Colors.text3 },

  emptyState:    { alignItems: 'center', paddingVertical: 60, paddingHorizontal: Spacing.xxxl },
  emptyIcon:     { width: 64, height: 64, borderRadius: 20, backgroundColor: Colors.bg3, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.lg, borderWidth: 1, borderColor: Colors.border },
  emptyTitle:    { fontSize: 18, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm, textAlign: 'center' },
  emptySubtitle: { fontSize: 14, color: Colors.text2, textAlign: 'center', lineHeight: 22 },
});

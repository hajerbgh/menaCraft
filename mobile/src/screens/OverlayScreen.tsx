import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Animated,
  Alert,
  Linking,
  Platform,
} from 'react-native';
import { Colors, Spacing, Radius } from '../theme';

const HOW_STEPS = [
  {
    name: 'Partage entrant',
    desc: 'Depuis Facebook ou WhatsApp, appuie sur "Partager" puis choisis VerifAI.',
  },
  {
    name: 'Envoi au backend',
    desc: 'Le texte et l\'image sont envoyés à l\'API FastAPI sur ton PC en temps réel.',
  },
  {
    name: 'Analyse multi-IA',
    desc: 'LLaMA3 + vérification source analysent le contenu en quelques secondes.',
  },
  {
    name: 'Résultat immédiat',
    desc: 'Score de fiabilité + explication + signaux détectés, directement dans l\'app.',
  },
];

export default function OverlayScreen() {
  const [autoAnalyze, setAutoAnalyze] = useState(true);
  const [alertFakeOnly, setAlertFakeOnly] = useState(false);

  const demoAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const showDemoOverlay = () => {
    demoAnim.setValue(0);
    Animated.spring(demoAnim, { toValue: 1, tension: 55, friction: 7, useNativeDriver: true }).start();
  };

  const openShareSettings = () => {
    Alert.alert(
      'Activer VerifAI dans le menu Partager',
      Platform.OS === 'android'
        ? 'Depuis Facebook ou WhatsApp :\n1. Appuie sur "Partager"\n2. Cherche VerifAI dans la liste\n3. Le contenu sera analysé automatiquement'
        : 'Sur iOS, VerifAI apparaît dans le menu de partage natif après installation.',
      [{ text: 'OK' }]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Overlay & Partage</Text>
        <Text style={styles.subtitle}>Détection depuis n'importe quelle app</Text>
      </View>

      {/* Demo card */}
      <View style={styles.demoCard}>
        <Text style={styles.demoLabel}>Aperçu de la détection</Text>
        <View style={styles.demoScreen}>
          {/* Fake social post */}
          <View style={styles.fakePost}>
            <View style={styles.fakeAvatar}>
              <Text style={styles.fakeAvatarText}>MK</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.fakeName}>Mohamed Karim</Text>
              <Text style={styles.fakeText}>
                URGENT : La 5G cause des mutations génétiques selon une étude secrète...
              </Text>
            </View>
          </View>

          {/* Overlay bubble */}
          <Animated.View
            style={[
              styles.overlayBubble,
              {
                opacity: demoAnim,
                transform: [
                  { scale: demoAnim.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) },
                ],
              },
            ]}
          >
            <View style={styles.bubbleHeader}>
              <Animated.View
                style={[styles.bubbleDot, { transform: [{ scale: pulseAnim }] }]}
              />
              <Text style={styles.bubbleTitle}>VerifAI</Text>
            </View>
            <View style={styles.bubbleRow}>
              <View style={styles.fakeBadge}>
                <Text style={styles.fakeBadgeText}>FAKE</Text>
              </View>
              <Text style={styles.bubbleScore}>22/100</Text>
            </View>
            <View style={styles.miniBar}>
              <View style={[styles.miniBarFill, { width: '22%' }]} />
            </View>
            <Text style={styles.bubbleDesc}>Source non vérifiable. Étude introuvable.</Text>
            <View style={styles.bubbleActions}>
              <TouchableOpacity style={styles.btnMain}>
                <Text style={styles.btnMainText}>Détails</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnSec}>
                <Text style={styles.btnSecText}>Ignorer</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>

        <TouchableOpacity style={styles.demoBtn} onPress={showDemoOverlay}>
          <Text style={styles.demoBtnText}>▶  Simuler une détection</Text>
        </TouchableOpacity>
      </View>

      {/* Share shortcut */}
      <TouchableOpacity style={styles.shareCard} onPress={openShareSettings} activeOpacity={0.8}>
        <View style={styles.shareIcon}>
          <Text style={{ fontSize: 24 }}>↗</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.shareTitle}>Analyser depuis une autre app</Text>
          <Text style={styles.shareDesc}>
            Facebook, WhatsApp, Twitter → "Partager" → VerifAI
          </Text>
        </View>
        <Text style={{ color: Colors.accent, fontSize: 18 }}>›</Text>
      </TouchableOpacity>

      {/* Settings */}
      <View style={styles.settingsCard}>
        <Text style={styles.settingsTitle}>Paramètres</Text>

        <View style={styles.settingRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.settingName}>Analyse automatique</Text>
            <Text style={styles.settingDesc}>Analyser le contenu dès réception</Text>
          </View>
          <Switch
            value={autoAnalyze}
            onValueChange={setAutoAnalyze}
            trackColor={{ false: Colors.bg4, true: Colors.accentDim }}
            thumbColor={autoAnalyze ? Colors.accent : Colors.text3}
          />
        </View>

        <View style={[styles.settingRow, { borderTopWidth: 1, borderTopColor: Colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.settingName}>Alertes FAKE uniquement</Text>
            <Text style={styles.settingDesc}>Ignorer les contenus "Douteux"</Text>
          </View>
          <Switch
            value={alertFakeOnly}
            onValueChange={setAlertFakeOnly}
            trackColor={{ false: Colors.bg4, true: Colors.accentDim }}
            thumbColor={alertFakeOnly ? Colors.accent : Colors.text3}
          />
        </View>
      </View>

      {/* How it works */}
      <View style={styles.howCard}>
        <Text style={styles.howTitle}>Comment ça fonctionne</Text>
        {HOW_STEPS.map((step, i) => (
          <View key={i} style={[styles.howStep, i > 0 && { borderTopWidth: 1, borderTopColor: Colors.border }]}>
            <View style={styles.howNum}>
              <Text style={styles.howNumText}>{i + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.howName}>{step.name}</Text>
              <Text style={styles.howDesc}>{step.desc}</Text>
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

  demoCard: {
    backgroundColor: Colors.bg2, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.lg, marginBottom: Spacing.lg,
  },
  demoLabel: {
    fontSize: 11, color: Colors.text3, textTransform: 'uppercase',
    letterSpacing: 0.8, fontWeight: '600', marginBottom: Spacing.md,
  },
  demoScreen: {
    backgroundColor: Colors.bg3, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.md, marginBottom: Spacing.md,
    minHeight: 170, position: 'relative', overflow: 'hidden',
  },
  fakePost: { flexDirection: 'row', gap: Spacing.md },
  fakeAvatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.bg4, alignItems: 'center', justifyContent: 'center',
  },
  fakeAvatarText: { fontSize: 13, fontWeight: '700', color: Colors.text2 },
  fakeName: { fontSize: 13, fontWeight: '600', color: Colors.text, marginBottom: 4 },
  fakeText: { fontSize: 12, color: Colors.text2, lineHeight: 18 },

  overlayBubble: {
    position: 'absolute', bottom: 12, right: 12,
    width: 185, backgroundColor: Colors.bg,
    borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border,
    padding: 12,
  },
  bubbleHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  bubbleDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.accent },
  bubbleTitle: { fontSize: 10, color: Colors.text2, textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: '600' },
  bubbleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 },
  fakeBadge: {
    backgroundColor: Colors.fakeDim, borderRadius: Radius.full,
    paddingHorizontal: 8, paddingVertical: 3,
    borderWidth: 1, borderColor: Colors.fakeBorder,
  },
  fakeBadgeText: { fontSize: 10, fontWeight: '700', color: Colors.fake },
  bubbleScore: { fontSize: 22, fontWeight: '800', color: Colors.fake },
  miniBar: { height: 3, backgroundColor: Colors.bg3, borderRadius: 2, marginBottom: 6, overflow: 'hidden' },
  miniBarFill: { height: '100%', backgroundColor: Colors.fake, borderRadius: 2 },
  bubbleDesc: { fontSize: 10, color: Colors.text2, lineHeight: 14, marginBottom: 8 },
  bubbleActions: { flexDirection: 'row', gap: 6 },
  btnMain: { flex: 1, backgroundColor: Colors.fakeDim, borderRadius: 6, paddingVertical: 5, alignItems: 'center' },
  btnMainText: { fontSize: 10, fontWeight: '600', color: Colors.fake },
  btnSec: { flex: 1, backgroundColor: Colors.bg3, borderRadius: 6, paddingVertical: 5, alignItems: 'center' },
  btnSecText: { fontSize: 10, color: Colors.text2 },

  demoBtn: {
    backgroundColor: Colors.bg3, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border,
    paddingVertical: 12, alignItems: 'center',
  },
  demoBtnText: { fontSize: 14, fontWeight: '600', color: Colors.accent },

  shareCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.accentDim, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.accentBorder,
    padding: Spacing.lg, marginBottom: Spacing.lg,
  },
  shareIcon: {
    width: 44, height: 44, borderRadius: 14,
    backgroundColor: Colors.accent + '30',
    alignItems: 'center', justifyContent: 'center',
  },
  shareTitle: { fontSize: 15, fontWeight: '700', color: Colors.accent, marginBottom: 3 },
  shareDesc: { fontSize: 12, color: Colors.text2 },

  settingsCard: {
    backgroundColor: Colors.bg2, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.lg, marginBottom: Spacing.lg,
  },
  settingsTitle: {
    fontSize: 11, color: Colors.text3, textTransform: 'uppercase',
    letterSpacing: 0.8, fontWeight: '600', marginBottom: Spacing.lg,
  },
  settingRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingVertical: Spacing.md, gap: Spacing.lg,
  },
  settingName: { fontSize: 14, fontWeight: '600', color: Colors.text, marginBottom: 2 },
  settingDesc: { fontSize: 12, color: Colors.text3, lineHeight: 18 },

  howCard: {
    backgroundColor: Colors.bg2, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.lg,
  },
  howTitle: {
    fontSize: 11, color: Colors.text3, textTransform: 'uppercase',
    letterSpacing: 0.8, fontWeight: '600', marginBottom: Spacing.lg,
  },
  howStep: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md, paddingVertical: Spacing.md },
  howNum: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: Colors.accentDim, borderWidth: 1, borderColor: Colors.accentBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  howNumText: { fontSize: 12, fontWeight: '800', color: Colors.accent },
  howName: { fontSize: 13, fontWeight: '600', color: Colors.text, marginBottom: 2 },
  howDesc: { fontSize: 12, color: Colors.text3, lineHeight: 18 },
});

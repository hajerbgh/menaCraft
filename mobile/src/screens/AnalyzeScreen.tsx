import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Animated,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { analyzeContent, AnalyzeResponse } from '../services/api';
import { saveToHistory } from '../services/history';
import { VerdictBadge, ScoreCard, AxisPill, PrimaryButton } from '../components';
import { Colors, Spacing, Radius } from '../theme';

const PLATFORMS = ['Facebook', 'Twitter', 'Instagram', 'WhatsApp', 'TikTok', 'Autre'];

const QUICK_PRESETS = [
  { label: 'Santé 🏥', text: 'Ce vaccin cause des effets secondaires mortels selon des médecins indépendants.' },
  { label: 'Politique 🏛', text: 'Le président a signé un décret secret pour supprimer les retraites.' },
  { label: '5G 📡', text: 'La 5G émet des radiations qui détruisent l\'ADN humain selon une étude confidentielle.' },
  { label: 'Tunisie 🇹🇳', text: 'El barka : kol el nas ena ygoulu beli el dawla bdet tzid fi el essa retirees.' },
];

export default function AnalyzeScreen() {
  const [text, setText] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [accountName, setAccountName] = useState('');
  const [platform, setPlatform] = useState('Facebook');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [showPlatforms, setShowPlatforms] = useState(false);

  const scrollRef = useRef<ScrollView>(null);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission refusée', 'VerifAI a besoin d\'accéder à ta galerie.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]) {
      setImageUri(res.assets[0].uri);
    }
  };

  const handleAnalyze = async () => {
    if (!text.trim() && !imageUri) {
      Alert.alert('Contenu requis', 'Entrez un texte ou sélectionnez une image à analyser.');
      return;
    }
    setIsLoading(true);
    setResult(null);
    try {
      const response = await analyzeContent({
        text: text.trim() || undefined,
        image_url: imageUri || undefined,
        source_url: sourceUrl.trim() || undefined,
        account_name: accountName.trim() || undefined,
        platform,
        lang: 'fr',
      });
      setResult(response);
      await saveToHistory({
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        text: text.trim() || undefined,
        platform,
        response,
      });
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 200);
    } catch (error: any) {
      const msg =
        error?.response?.data?.detail ||
        'Impossible de contacter le serveur.\n\nVérifie que :\n• Le backend Python est lancé\n• L\'IP dans api.ts est correcte\n• Ton téléphone et ton PC sont sur le même WiFi';
      Alert.alert('Erreur de connexion', msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setText('');
    setSourceUrl('');
    setAccountName('');
    setImageUri(null);
    setResult(null);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <View style={styles.logoMark}>
              <Text style={styles.logoIcon}>✓</Text>
            </View>
            <Text style={styles.logoText}>
              Verif<Text style={styles.logoAccent}>AI</Text>
            </Text>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>En ligne</Text>
          </View>
        </View>

        {/* Quick presets */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.presetRow}
          contentContainerStyle={{ gap: Spacing.sm }}
        >
          {QUICK_PRESETS.map(p => (
            <TouchableOpacity
              key={p.label}
              style={styles.presetPill}
              onPress={() => setText(p.text)}
            >
              <Text style={styles.presetLabel}>{p.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Input zone */}
        <View style={styles.inputZone}>
          <Text style={styles.inputLabel}>Contenu à vérifier</Text>
          <TextInput
            style={styles.textInput}
            value={text}
            onChangeText={setText}
            placeholder="Colle un texte, titre d'article, ou affirmation à vérifier..."
            placeholderTextColor={Colors.text3}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />

          {/* Platform row */}
          <View style={styles.metaRow}>
            <TouchableOpacity
              style={styles.platformBtn}
              onPress={() => setShowPlatforms(!showPlatforms)}
            >
              <Text style={styles.platformBtnText}>{platform}</Text>
              <Text style={{ color: Colors.text3, fontSize: 10 }}>
                {showPlatforms ? '▲' : '▼'}
              </Text>
            </TouchableOpacity>
            <TextInput
              style={styles.miniInput}
              value={accountName}
              onChangeText={setAccountName}
              placeholder="@compte"
              placeholderTextColor={Colors.text3}
              autoCapitalize="none"
            />
          </View>

          {showPlatforms && (
            <View style={styles.platformDropdown}>
              {PLATFORMS.map(p => (
                <TouchableOpacity
                  key={p}
                  style={[
                    styles.platformOption,
                    p === platform && styles.platformOptionActive,
                  ]}
                  onPress={() => {
                    setPlatform(p);
                    setShowPlatforms(false);
                  }}
                >
                  <Text
                    style={[
                      styles.platformOptionText,
                      p === platform && styles.platformOptionTextActive,
                    ]}
                  >
                    {p}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <TextInput
            style={[styles.miniInput, { marginTop: Spacing.sm }]}
            value={sourceUrl}
            onChangeText={setSourceUrl}
            placeholder="URL source (optionnel)"
            placeholderTextColor={Colors.text3}
            autoCapitalize="none"
            keyboardType="url"
          />
        </View>

        {/* Attach row */}
        <View style={styles.attachRow}>
          <TouchableOpacity
            style={[styles.attachBtn, imageUri ? styles.attachBtnActive : null]}
            onPress={pickImage}
          >
            <Text style={styles.attachIcon}>🖼</Text>
            <Text style={styles.attachText}>
              {imageUri ? 'Image ✓' : 'Image'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.attachBtn}
            onPress={() => Alert.alert('Bientôt', 'Analyse audio — disponible après le hackathon 😄')}
          >
            <Text style={styles.attachIcon}>🎙</Text>
            <Text style={styles.attachText}>Audio</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.attachBtn}
            onPress={() => Alert.alert('Bientôt', 'Analyse vidéo — disponible après le hackathon 😄')}
          >
            <Text style={styles.attachIcon}>▶</Text>
            <Text style={styles.attachText}>Vidéo</Text>
          </TouchableOpacity>
        </View>

        {/* CTA */}
        <PrimaryButton
          label={isLoading ? 'Analyse en cours...' : 'Analyser maintenant'}
          onPress={handleAnalyze}
          loading={isLoading}
          disabled={isLoading}
        />

        {/* Result */}
        {result && (
          <View>
            <ScoreCard
              score={result.score}
              verdict={result.verdict}
              explanation={result.explanation}
            />

            {/* Axes */}
            {result.services && (
              <View style={styles.axesGrid}>
                {result.services.source && (
                  <AxisPill
                    label="Source"
                    score={Math.round(result.services.source.score * 100)}
                  />
                )}
                {result.services.groq && (
                  <AxisPill
                    label="Contenu"
                    score={Math.round(result.services.groq.score * 100)}
                  />
                )}
                {result.services.deepfake && (
                  <AxisPill
                    label="Deepfake"
                    score={Math.round(result.services.deepfake.score * 100)}
                  />
                )}
              </View>
            )}

            {/* Flags */}
            {result.flags?.length > 0 && (
              <View style={styles.flagsBox}>
                <Text style={styles.flagsTitle}>Signaux détectés</Text>
                {result.flags.map((flag, i) => (
                  <View key={i} style={styles.flagRow}>
                    <View style={styles.flagDot} />
                    <Text style={styles.flagText}>{flag}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Reset */}
            <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
              <Text style={styles.resetText}>+ Nouvelle analyse</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 60 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flex: 1 },
  content: { padding: Spacing.lg },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
    paddingTop: Spacing.md,
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoMark: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: Colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  logoIcon: { fontSize: 20, color: Colors.bg, fontWeight: '800' },
  logoText: { fontSize: 24, fontWeight: '800', color: Colors.text },
  logoAccent: { color: Colors.accent },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  onlineDot: {
    width: 7, height: 7, borderRadius: 4,
    backgroundColor: Colors.accent,
  },
  onlineText: { fontSize: 12, color: Colors.text3 },

  presetRow: { marginBottom: Spacing.lg },
  presetPill: {
    backgroundColor: Colors.bg3,
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.full,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  presetLabel: { fontSize: 13, color: Colors.text2 },

  inputZone: {
    backgroundColor: Colors.bg2,
    borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  inputLabel: {
    fontSize: 11, color: Colors.text3,
    textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: '600',
  },
  textInput: {
    backgroundColor: Colors.bg3,
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    color: Colors.text,
    fontSize: 14,
    minHeight: 110,
  },
  metaRow: { flexDirection: 'row', gap: Spacing.sm },
  platformBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: Colors.bg3,
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: 12, paddingVertical: 10,
  },
  platformBtnText: { fontSize: 13, color: Colors.text2, fontWeight: '500' },
  platformDropdown: {
    backgroundColor: Colors.bg3,
    borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border,
    overflow: 'hidden',
  },
  platformOption: { paddingHorizontal: 14, paddingVertical: 11 },
  platformOptionActive: { backgroundColor: Colors.accentDim },
  platformOptionText: { fontSize: 14, color: Colors.text2 },
  platformOptionTextActive: { color: Colors.accent, fontWeight: '600' },
  miniInput: {
    flex: 1,
    backgroundColor: Colors.bg3,
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: 12, paddingVertical: 10,
    color: Colors.text, fontSize: 13,
  },

  attachRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  attachBtn: {
    flex: 1,
    backgroundColor: Colors.bg2,
    borderWidth: 1, borderStyle: 'dashed', borderColor: Colors.borderStrong,
    borderRadius: Radius.lg,
    paddingVertical: 13,
    alignItems: 'center', gap: 4,
  },
  attachBtnActive: {
    borderColor: Colors.accentBorder,
    backgroundColor: Colors.accentDim,
    borderStyle: 'solid',
  },
  attachIcon: { fontSize: 18 },
  attachText: { fontSize: 12, color: Colors.text2 },

  axesGrid: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },

  flagsBox: {
    backgroundColor: Colors.bg3,
    borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.lg,
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  flagsTitle: {
    fontSize: 11, color: Colors.text3,
    textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: '600',
  },
  flagRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  flagDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: Colors.fake, marginTop: 6 },
  flagText: { fontSize: 13, color: Colors.text2, flex: 1, lineHeight: 20 },

  resetBtn: {
    marginTop: Spacing.lg,
    paddingVertical: 14,
    borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border,
    alignItems: 'center',
  },
  resetText: { fontSize: 14, color: Colors.text2, fontWeight: '600' },
});

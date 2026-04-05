import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, ScrollView, StyleSheet,
  TouchableOpacity, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { analyzeContent, AnalyzeResponse } from '../services/api';
import { saveToHistory } from '../services/history';
import { ScoreCard, ServiceBreakdown, PrimaryButton } from '../components';
import { Colors, Spacing, Radius } from '../theme';

const PLATFORMS = ['Facebook', 'Twitter', 'Instagram', 'WhatsApp', 'TikTok', 'YouTube', 'Autre'];

const PRESETS = [
  { label: '🏥 Santé',    text: 'Ce vaccin cause des effets secondaires mortels selon des médecins indépendants.' },
  { label: '🏛 Politique', text: 'Le président a signé un décret secret pour supprimer les retraites.' },
  { label: '📡 5G',        text: 'La 5G émet des radiations qui détruisent l\'ADN humain selon une étude confidentielle.' },
  { label: '🇹🇳 Tunisie',  text: 'El barka : kol el nas ena ygoulu beli el dawla bdet tzid fi el essa retirees.' },
];

type InputMode = 'text' | 'image' | 'video';

export default function AnalyzeScreen() {
  const [text, setText]               = useState('');
  const [sourceUrl, setSourceUrl]     = useState('');
  const [videoUrl, setVideoUrl]       = useState('');
  const [accountName, setAccountName] = useState('');
  const [platform, setPlatform]       = useState('Facebook');
  const [imageUri, setImageUri]       = useState<string | null>(null);
  const [inputMode, setInputMode]     = useState<InputMode>('text');
  const [showPlatforms, setShowPlatforms] = useState(false);
  const [isLoading, setIsLoading]     = useState(false);
  const [result, setResult]           = useState<AnalyzeResponse | null>(null);

  const scrollRef = useRef<ScrollView>(null);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission refusée', 'VerifAI a besoin d\'accéder à ta galerie.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]) {
      setImageUri(res.assets[0].uri);
      setInputMode('image');
    }
  };

  const handleAnalyze = async () => {
    if (!text.trim() && !imageUri && !videoUrl.trim() && !sourceUrl.trim()) {
      Alert.alert('Contenu requis', 'Entrez un texte, une URL vidéo, une image ou une URL source.');
      return;
    }
    setIsLoading(true);
    setResult(null);
    try {
      const response = await analyzeContent({
        text:         text.trim()       || undefined,
        image_url:    imageUri          || undefined,
        video_url:    videoUrl.trim()   || undefined,
        source_url:   sourceUrl.trim()  || undefined,
        account_name: accountName.trim()|| undefined,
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
      Alert.alert(
        'Erreur de connexion',
        error?.response?.data?.detail ||
        'Vérifier que le backend est lancé et que l\'IP dans api.ts est correcte.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setText(''); setSourceUrl(''); setVideoUrl('');
    setAccountName(''); setImageUri(null);
    setInputMode('text'); setResult(null);
  };

  return (
    <KeyboardAvoidingView
      style={s.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        ref={scrollRef}
        style={s.scroll}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Header ── */}
        <View style={s.header}>
          <View style={s.logoRow}>
            <View style={s.logoMark}>
              <Text style={s.logoIcon}>✓</Text>
            </View>
            <Text style={s.logoText}>Verif<Text style={s.logoAccent}>AI</Text></Text>
          </View>
          <View style={s.onlineRow}>
            <View style={s.onlineDot} />
            <Text style={s.onlineText}>En ligne</Text>
          </View>
        </View>

        {/* ── Presets ── */}
        <ScrollView
          horizontal showsHorizontalScrollIndicator={false}
          style={s.presetRow} contentContainerStyle={{ gap: Spacing.sm }}
        >
          {PRESETS.map(p => (
            <TouchableOpacity
              key={p.label} style={s.presetPill}
              onPress={() => { setText(p.text); setInputMode('text'); }}
            >
              <Text style={s.presetLabel}>{p.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── Input Mode Switcher ── */}
        <View style={s.modeSwitcher}>
          {(['text', 'image', 'video'] as InputMode[]).map(m => {
            const icons = { text: '📝 Texte', image: '🖼 Image', video: '🎬 Vidéo' };
            return (
              <TouchableOpacity
                key={m}
                style={[s.modeBtn, inputMode === m && s.modeBtnActive]}
                onPress={() => {
                  setInputMode(m);
                  if (m === 'image') pickImage();
                }}
              >
                <Text style={[s.modeBtnText, inputMode === m && s.modeBtnTextActive]}>
                  {icons[m]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── Input Zone ── */}
        <View style={s.inputZone}>
          <Text style={s.inputLabel}>Contenu à vérifier</Text>

          {inputMode === 'text' && (
            <TextInput
              style={s.textInput}
              value={text}
              onChangeText={setText}
              placeholder="Colle un texte, titre d'article ou affirmation..."
              placeholderTextColor={Colors.text3}
              multiline numberOfLines={5}
              textAlignVertical="top"
            />
          )}

          {inputMode === 'image' && (
            <TouchableOpacity style={s.imageZone} onPress={pickImage}>
              {imageUri
                ? <Text style={s.imageSelected}>🖼  Image sélectionnée ✓{'\n'}<Text style={s.imageHint}>Appuyer pour changer</Text></Text>
                : <Text style={s.imagePlaceholder}>+ Choisir une image depuis la galerie</Text>}
            </TouchableOpacity>
          )}

          {inputMode === 'video' && (
            <TextInput
              style={s.miniInput}
              value={videoUrl}
              onChangeText={setVideoUrl}
              placeholder="https://youtube.com/watch?v=… ou URL .mp4"
              placeholderTextColor={Colors.text3}
              autoCapitalize="none"
              keyboardType="url"
            />
          )}

          {/* Also allow text alongside image/video */}
          {inputMode !== 'text' && (
            <TextInput
              style={[s.textInput, { minHeight: 60, marginTop: Spacing.sm }]}
              value={text}
              onChangeText={setText}
              placeholder="Texte / légende (optionnel)"
              placeholderTextColor={Colors.text3}
              multiline numberOfLines={3}
              textAlignVertical="top"
            />
          )}

          {/* Platform + Account */}
          <View style={s.metaRow}>
            <TouchableOpacity
              style={s.platformBtn}
              onPress={() => setShowPlatforms(!showPlatforms)}
            >
              <Text style={s.platformBtnText}>{platform}</Text>
              <Text style={{ color: Colors.text3, fontSize: 10 }}>{showPlatforms ? '▲' : '▼'}</Text>
            </TouchableOpacity>
            <TextInput
              style={s.miniInput}
              value={accountName}
              onChangeText={setAccountName}
              placeholder="@compte"
              placeholderTextColor={Colors.text3}
              autoCapitalize="none"
            />
          </View>

          {showPlatforms && (
            <View style={s.dropdown}>
              {PLATFORMS.map(p => (
                <TouchableOpacity
                  key={p}
                  style={[s.dropItem, p === platform && s.dropItemActive]}
                  onPress={() => { setPlatform(p); setShowPlatforms(false); }}
                >
                  <Text style={[s.dropItemText, p === platform && s.dropItemTextActive]}>{p}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <TextInput
            style={[s.miniInput, { marginTop: Spacing.sm }]}
            value={sourceUrl}
            onChangeText={setSourceUrl}
            placeholder="URL source (optionnel)"
            placeholderTextColor={Colors.text3}
            autoCapitalize="none"
            keyboardType="url"
          />
        </View>

        {/* ── CTA ── */}
        <PrimaryButton
          label={isLoading ? 'Analyse en cours...' : 'Analyser maintenant'}
          onPress={handleAnalyze}
          loading={isLoading}
          disabled={isLoading}
        />

        {/* ── Result ── */}
        {result && (
          <View>
            <ScoreCard
              score={result.score}
              verdict={result.verdict}
              explanation={result.explanation}
              confidence={result.confidence}
              contentType={result.content_type}
            />

            {result.service_scores && Object.keys(result.service_scores).length > 0 && (
              <ServiceBreakdown serviceScores={result.service_scores} />
            )}

            {result.flags?.length > 0 && (
              <View style={s.flagsBox}>
                <Text style={s.flagsTitle}>⚠ Signaux détectés</Text>
                {result.flags.map((flag, i) => (
                  <View key={i} style={s.flagRow}>
                    <View style={s.flagDot} />
                    <Text style={s.flagText}>{flag}</Text>
                  </View>
                ))}
              </View>
            )}

            <TouchableOpacity style={s.resetBtn} onPress={handleReset}>
              <Text style={s.resetText}>↩ Nouvelle analyse</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 80 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll:    { flex: 1 },
  content:   { padding: Spacing.lg },

  header:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.xl, paddingTop: Spacing.md },
  logoRow:   { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoMark:  { width: 38, height: 38, borderRadius: 12, backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center' },
  logoIcon:  { fontSize: 20, color: Colors.bg, fontWeight: '800' },
  logoText:  { fontSize: 24, fontWeight: '800', color: Colors.text },
  logoAccent:{ color: Colors.accent },
  onlineRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.accent },
  onlineText:{ fontSize: 12, color: Colors.text3 },

  presetRow: { marginBottom: Spacing.lg },
  presetPill:{ backgroundColor: Colors.bg3, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.full, paddingHorizontal: 14, paddingVertical: 8 },
  presetLabel:{ fontSize: 13, color: Colors.text2 },

  modeSwitcher: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  modeBtn:      { flex: 1, paddingVertical: 10, borderRadius: Radius.md, backgroundColor: Colors.bg2, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  modeBtnActive:{ backgroundColor: Colors.accentDim, borderColor: Colors.accentBorder },
  modeBtnText:  { fontSize: 13, color: Colors.text3, fontWeight: '600' },
  modeBtnTextActive: { color: Colors.accent },

  inputZone: { backgroundColor: Colors.bg2, borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.border, padding: Spacing.lg, marginBottom: Spacing.md, gap: Spacing.sm },
  inputLabel:{ fontSize: 11, color: Colors.text3, textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: '600' },
  textInput: { backgroundColor: Colors.bg3, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.lg, padding: Spacing.md, color: Colors.text, fontSize: 14, minHeight: 110 },

  imageZone:        { backgroundColor: Colors.bg3, borderWidth: 1, borderStyle: 'dashed', borderColor: Colors.accentBorder, borderRadius: Radius.lg, padding: Spacing.xl, alignItems: 'center', minHeight: 90, justifyContent: 'center' },
  imageSelected:    { fontSize: 14, color: Colors.accent, fontWeight: '600', textAlign: 'center', lineHeight: 22 },
  imageHint:        { fontSize: 12, color: Colors.text3, fontWeight: '400' },
  imagePlaceholder: { fontSize: 14, color: Colors.text3 },

  metaRow:           { flexDirection: 'row', gap: Spacing.sm },
  platformBtn:       { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.bg3, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md, paddingHorizontal: 12, paddingVertical: 10 },
  platformBtnText:   { fontSize: 13, color: Colors.text2, fontWeight: '500' },
  miniInput:         { flex: 1, backgroundColor: Colors.bg3, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md, paddingHorizontal: 12, paddingVertical: 10, color: Colors.text, fontSize: 13 },
  dropdown:          { backgroundColor: Colors.bg3, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  dropItem:          { paddingHorizontal: 14, paddingVertical: 11 },
  dropItemActive:    { backgroundColor: Colors.accentDim },
  dropItemText:      { fontSize: 14, color: Colors.text2 },
  dropItemTextActive:{ color: Colors.accent, fontWeight: '600' },

  flagsBox:   { backgroundColor: Colors.bg2, borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.border, padding: Spacing.lg, marginTop: Spacing.md, gap: Spacing.sm },
  flagsTitle: { fontSize: 11, color: Colors.fake, textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: '700' },
  flagRow:    { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  flagDot:    { width: 5, height: 5, borderRadius: 3, backgroundColor: Colors.fake, marginTop: 7 },
  flagText:   { fontSize: 13, color: Colors.text2, flex: 1, lineHeight: 20 },

  resetBtn:  { marginTop: Spacing.lg, paddingVertical: 14, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  resetText: { fontSize: 14, color: Colors.text2, fontWeight: '600' },
});

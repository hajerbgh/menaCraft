import 'package:flutter/material.dart';

class C {
  // Backgrounds
  static const white = Color(0xFFFFFFFF);
  static const bg = Color(0xFFF4F7FB);
  static const bg2 = Color(0xFFEBEFF6);
  static const navy = Color(0xFF1B2B4B);
  static const navyLight = Color(0xFF243558);

  // Brand green
  static const green = Color(0xFF00C896);
  static const greenDim = Color(0x1500C896);
  static const greenBorder = Color(0x3000C896);
  static const greenText = Color(0xFF007A5E);

  // Verdicts
  static const reliable = Color(0xFF00C896);
  static const reliableDim = Color(0x1500C896);
  static const reliableText = Color(0xFF007A5E);

  static const doubtful = Color(0xFFFF8C00);
  static const doubtfulDim = Color(0x15FF8C00);
  static const doubtfulText = Color(0xFFB85E00);

  static const fake = Color(0xFFE8344A);
  static const fakeDim = Color(0x15E8344A);
  static const fakeText = Color(0xFFB01F32);

  // Text
  static const text = Color(0xFF1B2B4B);
  static const text2 = Color(0xFF4A5568);
  static const text3 = Color(0xFF8A96A8);

  // Border
  static const border = Color(0xFFE2E8F0);
  static const borderStrong = Color(0xFFCBD5E0);
}

class AppTheme {
  static ThemeData get light => ThemeData(
        brightness: Brightness.light,
        scaffoldBackgroundColor: C.bg,
        colorScheme: const ColorScheme.light(
          primary: C.green,
          surface: C.white,
        ),
        appBarTheme: const AppBarTheme(
          backgroundColor: C.white,
          elevation: 0,
          centerTitle: false,
          iconTheme: IconThemeData(color: C.navy),
          titleTextStyle: TextStyle(
              color: C.navy, fontSize: 20, fontWeight: FontWeight.w800),
        ),
        cardTheme: CardThemeData(
          color: C.white,
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
            side: const BorderSide(color: C.border),
          ),
        ),
      );
}

enum Verdict { reliable, doubtful, fake }

class VS {
  final Color color;
  final Color dim;
  final Color textColor;
  final String label;
  final IconData icon;

  const VS(
      {required this.color,
      required this.dim,
      required this.textColor,
      required this.label,
      required this.icon});
}

VS getVS(Verdict v) {
  switch (v) {
    case Verdict.reliable:
      return const VS(
          color: C.reliable,
          dim: C.reliableDim,
          textColor: C.reliableText,
          label: 'FIABLE',
          icon: Icons.check_circle_rounded);
    case Verdict.doubtful:
      return const VS(
          color: C.doubtful,
          dim: C.doubtfulDim,
          textColor: C.doubtfulText,
          label: 'DOUTEUX',
          icon: Icons.warning_rounded);
    case Verdict.fake:
      return const VS(
          color: C.fake,
          dim: C.fakeDim,
          textColor: C.fakeText,
          label: 'FAKE',
          icon: Icons.cancel_rounded);
  }
}

Verdict verdictFromString(String s) {
  switch (s.toUpperCase()) {
    case 'RELIABLE':
      return Verdict.reliable;
    case 'DOUBTFUL':
      return Verdict.doubtful;
    default:
      return Verdict.fake;
  }
}

Color scoreColor(double score) {
  if (score >= 0.70) return C.reliable;
  if (score >= 0.40) return C.doubtful;
  return C.fake;
}

// Simple explanation generator for non-technical users
String simplifyExplanation(String explanation, Verdict verdict, double score) {
  if (explanation.isEmpty) {
    switch (verdict) {
      case Verdict.reliable:
        return 'Ce contenu semble authentique. Les sources et le contenu sont cohérents.';
      case Verdict.doubtful:
        return 'Ce contenu présente des éléments suspects. Vérifiez les sources avant de partager.';
      case Verdict.fake:
        return 'Attention ! Ce contenu semble faux ou manipulé. Ne le partagez pas.';
    }
  }
  return explanation;
}

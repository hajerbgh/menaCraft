import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

// ─── App Card ──────────────────────────────────────────────────────────────────
class AppCard extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry? padding;
  final Color? color;

  const AppCard({super.key, required this.child, this.padding, this.color});

  @override
  Widget build(BuildContext context) => Container(
    width: double.infinity,
    padding: padding ?? const EdgeInsets.all(16),
    decoration: BoxDecoration(
      color: color ?? C.white,
      borderRadius: BorderRadius.circular(16),
      border: Border.all(color: C.border),
      boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 8, offset: const Offset(0, 2))],
    ),
    child: child,
  );
}

// ─── Navy Card ─────────────────────────────────────────────────────────────────
class NavyCard extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry? padding;

  const NavyCard({super.key, required this.child, this.padding});

  @override
  Widget build(BuildContext context) => Container(
    width: double.infinity,
    padding: padding ?? const EdgeInsets.all(20),
    decoration: BoxDecoration(
      gradient: const LinearGradient(colors: [C.navy, C.navyLight], begin: Alignment.topLeft, end: Alignment.bottomRight),
      borderRadius: BorderRadius.circular(20),
    ),
    child: child,
  );
}

// ─── Verdict Badge ─────────────────────────────────────────────────────────────
class VerdictBadge extends StatelessWidget {
  final Verdict verdict;
  final double fontSize;

  const VerdictBadge({super.key, required this.verdict, this.fontSize = 12});

  @override
  Widget build(BuildContext context) {
    final vs = getVS(verdict);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
      decoration: BoxDecoration(color: vs.dim, borderRadius: BorderRadius.circular(100)),
      child: Row(mainAxisSize: MainAxisSize.min, children: [
        Icon(vs.icon, color: vs.textColor, size: fontSize + 2),
        const SizedBox(width: 5),
        Text(vs.label, style: TextStyle(color: vs.textColor, fontSize: fontSize, fontWeight: FontWeight.w700, letterSpacing: 0.3)),
      ]),
    );
  }
}

// ─── Score Bar ─────────────────────────────────────────────────────────────────
class ScoreBar extends StatefulWidget {
  final double score;   // 0.0 – 1.0
  final Color color;
  final double height;

  const ScoreBar({super.key, required this.score, required this.color, this.height = 8});

  @override
  State<ScoreBar> createState() => _ScoreBarState();
}

class _ScoreBarState extends State<ScoreBar> with SingleTickerProviderStateMixin {
  late AnimationController _ctrl;
  late Animation<double> _anim;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(duration: const Duration(milliseconds: 1000), vsync: this);
    _anim = Tween<double>(begin: 0, end: widget.score).animate(CurvedAnimation(parent: _ctrl, curve: Curves.easeOut));
    _ctrl.forward();
  }

  @override
  void dispose() { _ctrl.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) => Container(
    height: widget.height,
    decoration: BoxDecoration(color: C.bg2, borderRadius: BorderRadius.circular(100)),
    child: AnimatedBuilder(
      animation: _anim,
      builder: (_, __) => FractionallySizedBox(
        alignment: Alignment.centerLeft,
        widthFactor: _anim.value,
        child: Container(decoration: BoxDecoration(color: widget.color, borderRadius: BorderRadius.circular(100))),
      ),
    ),
  );
}

// ─── Big Result Card ───────────────────────────────────────────────────────────
class ResultCard extends StatelessWidget {
  final double score;   // 0.0 – 1.0
  final Verdict verdict;
  final String explanation;

  const ResultCard({super.key, required this.score, required this.verdict, required this.explanation});

  @override
  Widget build(BuildContext context) {
    final vs = getVS(verdict);
    final sc = scoreColor(score);

    return AppCard(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
          VerdictBadge(verdict: verdict, fontSize: 14),
          Row(crossAxisAlignment: CrossAxisAlignment.baseline, textBaseline: TextBaseline.alphabetic, children: [
            Text('${(score * 100).round()}', style: TextStyle(fontSize: 48, fontWeight: FontWeight.w900, color: sc, height: 1)),
            const Text('%', style: TextStyle(fontSize: 16, color: C.text3, fontWeight: FontWeight.w500)),
          ]),
        ]),
        const SizedBox(height: 12),
        ScoreBar(score: score, color: sc),
        const SizedBox(height: 16),
        Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(color: vs.dim, borderRadius: BorderRadius.circular(12)),
          child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Icon(Icons.lightbulb_outline_rounded, color: vs.textColor, size: 18),
            const SizedBox(width: 10),
            Expanded(child: Text(explanation, style: TextStyle(color: vs.textColor, fontSize: 13, height: 1.6, fontWeight: FontWeight.w500))),
          ]),
        ),
      ]),
    );
  }
}

// ─── Axis Card ─────────────────────────────────────────────────────────────────
class AxisCard extends StatelessWidget {
  final String label;
  final double score;   // 0.0 – 1.0
  final IconData icon;

  const AxisCard({super.key, required this.label, required this.score, required this.icon});

  @override
  Widget build(BuildContext context) {
    final sc = scoreColor(score);
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(color: C.white, borderRadius: BorderRadius.circular(14), border: Border.all(color: C.border)),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Icon(icon, color: sc, size: 20),
          const SizedBox(height: 8),
          Text(label, style: const TextStyle(fontSize: 11, color: C.text3, fontWeight: FontWeight.w600)),
          const SizedBox(height: 4),
          Text('${(score * 100).round()}%', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800, color: sc)),
          const SizedBox(height: 6),
          ScoreBar(score: score, color: sc, height: 4),
        ]),
      ),
    );
  }
}

// ─── Primary Button ────────────────────────────────────────────────────────────
class PrimaryBtn extends StatelessWidget {
  final String label;
  final VoidCallback? onPressed;
  final bool loading;
  final IconData? icon;
  final Color? color;

  const PrimaryBtn({super.key, required this.label, this.onPressed, this.loading = false, this.icon, this.color});

  @override
  Widget build(BuildContext context) => SizedBox(
    width: double.infinity, height: 54,
    child: ElevatedButton(
      onPressed: loading ? null : onPressed,
      style: ElevatedButton.styleFrom(
        backgroundColor: color ?? C.green,
        foregroundColor: Colors.white,
        disabledBackgroundColor: (color ?? C.green).withOpacity(0.5),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
        elevation: 0,
      ),
      child: loading
          ? const SizedBox(width: 22, height: 22, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5))
          : Row(mainAxisAlignment: MainAxisAlignment.center, children: [
              if (icon != null) ...[Icon(icon, size: 20), const SizedBox(width: 8)],
              Text(label, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
            ]),
    ),
  );
}

// ─── Section Title ─────────────────────────────────────────────────────────────
class SectionTitle extends StatelessWidget {
  final String title;
  final String? action;
  final VoidCallback? onAction;

  const SectionTitle({super.key, required this.title, this.action, this.onAction});

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(bottom: 12),
    child: Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
      Text(title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: C.navy)),
      if (action != null) GestureDetector(onTap: onAction, child: Text(action!, style: const TextStyle(fontSize: 13, color: C.green, fontWeight: FontWeight.w600))),
    ]),
  );
}

// ─── Stat Card ─────────────────────────────────────────────────────────────────
class StatCard extends StatelessWidget {
  final String value;
  final String label;
  final Color color;
  final IconData icon;

  const StatCard({super.key, required this.value, required this.label, required this.color, required this.icon});

  @override
  Widget build(BuildContext context) => Expanded(
    child: Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(color: C.white, borderRadius: BorderRadius.circular(14), border: Border.all(color: C.border)),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Container(width: 32, height: 32, decoration: BoxDecoration(color: color.withOpacity(0.12), borderRadius: BorderRadius.circular(8)), child: Icon(icon, color: color, size: 16)),
        const SizedBox(height: 10),
        Text(value, style: TextStyle(fontSize: 26, fontWeight: FontWeight.w900, color: color)),
        const SizedBox(height: 2),
        Text(label, style: const TextStyle(fontSize: 11, color: C.text3)),
      ]),
    ),
  );
}

// ─── Empty State ───────────────────────────────────────────────────────────────
class EmptyState extends StatelessWidget {
  final String title;
  final String subtitle;
  final IconData icon;

  const EmptyState({super.key, required this.title, required this.subtitle, this.icon = Icons.search_rounded});

  @override
  Widget build(BuildContext context) => Center(
    child: Padding(
      padding: const EdgeInsets.all(40),
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        Container(width: 72, height: 72, decoration: BoxDecoration(color: C.bg2, borderRadius: BorderRadius.circular(20)), child: Icon(icon, color: C.text3, size: 32)),
        const SizedBox(height: 16),
        Text(title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: C.navy), textAlign: TextAlign.center),
        const SizedBox(height: 8),
        Text(subtitle, style: const TextStyle(fontSize: 14, color: C.text2, height: 1.5), textAlign: TextAlign.center),
      ]),
    ),
  );
}

// ─── Flag Item ─────────────────────────────────────────────────────────────────
class FlagItem extends StatelessWidget {
  final String text;

  const FlagItem({super.key, required this.text});

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(bottom: 8),
    child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Container(width: 6, height: 6, margin: const EdgeInsets.only(top: 6, right: 10), decoration: const BoxDecoration(color: C.fake, shape: BoxShape.circle)),
      Expanded(child: Text(text, style: const TextStyle(fontSize: 13, color: C.text2, height: 1.5))),
    ]),
  );
}

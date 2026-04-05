import 'package:flutter/material.dart';
import '../services/history_service.dart';
import '../theme/app_theme.dart';
import '../widgets/common_widgets.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});
  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  Map<String, dynamic>? _stats;
  List<HistoryItem> _recents = [];

  @override
  void initState() { super.initState(); _load(); }

  Future<void> _load() async {
    final s = await HistoryService.stats();
    final h = await HistoryService.get();
    setState(() { _stats = s; _recents = h.take(5).toList(); });
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: C.bg,
    body: SafeArea(
      child: RefreshIndicator(
        onRefresh: _load,
        color: C.green,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            const SizedBox(height: 8),
            const Text('Tableau de bord', style: TextStyle(fontSize: 28, fontWeight: FontWeight.w900, color: C.navy)),
            const SizedBox(height: 4),
            const Text('Vos analyses en un coup d\'œil', style: TextStyle(fontSize: 14, color: C.text3)),
            const SizedBox(height: 20),

            // Stats
            Row(children: [
              StatCard(value: '${_stats?['total'] ?? 0}', label: 'Analyses', color: C.navy, icon: Icons.bar_chart_rounded),
              const SizedBox(width: 10),
              StatCard(value: '${_stats?['fakes'] ?? 0}', label: 'Fakes', color: C.fake, icon: Icons.cancel_rounded),
            ]),
            const SizedBox(height: 10),
            Row(children: [
              StatCard(value: '${_stats?['fakeRate'] ?? 0}%', label: 'Taux fake', color: C.doubtful, icon: Icons.warning_rounded),
              const SizedBox(width: 10),
              const StatCard(value: '3 IA', label: 'Moteurs', color: C.green, icon: Icons.auto_awesome_rounded),
            ]),
            const SizedBox(height: 16),

            // Repartition
            if ((_stats?['total'] ?? 0) > 0) ...[
              AppCard(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                const SectionTitle(title: 'Répartition'),
                _RepartRow(label: 'FAKE', color: C.fake, count: _stats?['fakes'] ?? 0, total: _stats?['total'] ?? 1),
                const SizedBox(height: 10),
                _RepartRow(label: 'DOUTEUX', color: C.doubtful, count: _stats?['doubtful'] ?? 0, total: _stats?['total'] ?? 1),
                const SizedBox(height: 10),
                _RepartRow(label: 'FIABLE', color: C.reliable, count: _stats?['reliable'] ?? 0, total: _stats?['total'] ?? 1),
              ])),
              const SizedBox(height: 16),
            ],

            // Bar chart
            AppCard(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              const SectionTitle(title: '7 derniers jours'),
              _BarChart(days: List<Map<String, dynamic>>.from(_stats?['days'] ?? [])),
            ])),
            const SizedBox(height: 16),

            // Recents
            AppCard(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              const SectionTitle(title: 'Récentes', action: 'Tout voir'),
              if (_recents.isEmpty)
                const Padding(
                  padding: EdgeInsets.symmetric(vertical: 20),
                  child: Center(child: Text('Aucune analyse pour l\'instant.', style: TextStyle(color: C.text3))),
                )
              else ..._recents.map((item) => _RecentRow(item: item)),
            ])),
            const SizedBox(height: 16),

            // Engines
            AppCard(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              const SectionTitle(title: 'Moteurs IA'),
              ..._engines.map((e) => _EngineRow(e: e)),
            ])),
            const SizedBox(height: 40),
          ]),
        ),
      ),
    ),
  );
}

class _RepartRow extends StatelessWidget {
  final String label;
  final Color color;
  final int count, total;
  const _RepartRow({required this.label, required this.color, required this.count, required this.total});

  @override
  Widget build(BuildContext context) => Row(children: [
    SizedBox(width: 64, child: Text(label, style: TextStyle(fontSize: 10, color: color, fontWeight: FontWeight.w700))),
    const SizedBox(width: 8),
    Expanded(child: Container(height: 8, decoration: BoxDecoration(color: C.bg2, borderRadius: BorderRadius.circular(100)),
      child: FractionallySizedBox(alignment: Alignment.centerLeft, widthFactor: total > 0 ? count / total : 0,
        child: Container(decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(100)))))),
    const SizedBox(width: 10),
    Text('$count', style: TextStyle(fontSize: 15, color: color, fontWeight: FontWeight.w800)),
  ]);
}

class _BarChart extends StatelessWidget {
  final List<Map<String, dynamic>> days;
  const _BarChart({required this.days});

  @override
  Widget build(BuildContext context) {
    if (days.isEmpty) return const SizedBox(height: 80);
    final maxCount = days.map((d) => d['count'] as int).reduce((a, b) => a > b ? a : b);
    return SizedBox(
      height: 110,
      child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: days.map((d) {
        final count = d['count'] as int;
        final h = count > 0 ? (count / (maxCount > 0 ? maxCount : 1)) * 70.0 : 4.0;
        return Expanded(child: Column(mainAxisAlignment: MainAxisAlignment.end, children: [
          if (count > 0) Text('$count', style: const TextStyle(fontSize: 10, color: C.text2, fontWeight: FontWeight.w600)),
          const SizedBox(height: 4),
          Container(height: h, margin: const EdgeInsets.symmetric(horizontal: 3), decoration: BoxDecoration(color: count > 0 ? C.green : C.bg2, borderRadius: BorderRadius.circular(6))),
          const SizedBox(height: 6),
          Text(d['label'] as String, style: const TextStyle(fontSize: 10, color: C.text3)),
        ]));
      }).toList()),
    );
  }
}

class _RecentRow extends StatelessWidget {
  final HistoryItem item;
  const _RecentRow({required this.item});

  @override
  Widget build(BuildContext context) {
    final verdict = verdictFromString(item.response.verdict);
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 10),
      decoration: const BoxDecoration(border: Border(top: BorderSide(color: C.border))),
      child: Row(children: [
        VerdictBadge(verdict: verdict),
        const SizedBox(width: 10),
        Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(item.text ?? 'Analyse image', maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: C.navy)),
          Text('${item.platform} · ${item.relativeDate}', style: const TextStyle(fontSize: 11, color: C.text3)),
        ])),
        Text('${(item.response.score * 100).round()}%', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: scoreColor(item.response.score))),
      ]),
    );
  }
}

const _engines = [
  {'name': 'LLaMA3-8B via Groq', 'desc': 'Analyse sémantique du contenu', 'color': C.green, 'tag': 'Texte'},
  {'name': 'CLIP ViT-L/14', 'desc': 'Cohérence image / légende', 'color': C.navy, 'tag': 'Vision'},
  {'name': 'Hive Moderation', 'desc': 'Détection deepfake', 'color': C.doubtful, 'tag': 'Deepfake'},
  {'name': 'Source Checker', 'desc': 'Vérification domaine & compte', 'color': C.text3, 'tag': 'Source'},
];

class _EngineRow extends StatelessWidget {
  final Map<String, dynamic> e;
  const _EngineRow({required this.e});

  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(vertical: 10),
    decoration: const BoxDecoration(border: Border(top: BorderSide(color: C.border))),
    child: Row(children: [
      Container(width: 8, height: 8, decoration: BoxDecoration(color: e['color'] as Color, shape: BoxShape.circle)),
      const SizedBox(width: 12),
      Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(e['name'] as String, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: C.navy)),
        Text(e['desc'] as String, style: const TextStyle(fontSize: 11, color: C.text3)),
      ])),
      Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
        decoration: BoxDecoration(color: (e['color'] as Color).withOpacity(0.1), borderRadius: BorderRadius.circular(100)),
        child: Text(e['tag'] as String, style: TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: e['color'] as Color)),
      ),
    ]),
  );
}

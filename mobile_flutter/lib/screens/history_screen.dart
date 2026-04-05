import 'package:flutter/material.dart';
import '../services/history_service.dart';
import '../theme/app_theme.dart';
import '../widgets/common_widgets.dart';

class HistoryScreen extends StatefulWidget {
  const HistoryScreen({super.key});
  @override
  State<HistoryScreen> createState() => _HistoryScreenState();
}

class _HistoryScreenState extends State<HistoryScreen> {
  List<HistoryItem> _history = [];
  String _filter = 'ALL';
  String _search = '';
  final _ctrl = TextEditingController();

  @override
  void initState() { super.initState(); _load(); }

  Future<void> _load() async {
    final h = await HistoryService.get();
    setState(() => _history = h);
  }

  Future<void> _clear() async {
    final ok = await showDialog<bool>(context: context, builder: (_) => AlertDialog(
      backgroundColor: C.white, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      title: const Text('Effacer l\'historique', style: TextStyle(color: C.navy, fontWeight: FontWeight.w700)),
      content: const Text('Cette action est irréversible.', style: TextStyle(color: C.text2)),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('Annuler', style: TextStyle(color: C.text2))),
        TextButton(onPressed: () => Navigator.pop(context, true), child: const Text('Effacer', style: TextStyle(color: C.fake, fontWeight: FontWeight.w700))),
      ],
    ));
    if (ok == true) { await HistoryService.clear(); setState(() => _history = []); }
  }

  List<HistoryItem> get _filtered => _history.where((item) {
    final mf = _filter == 'ALL' || item.response.verdict == _filter;
    final ms = _search.isEmpty || (item.text?.toLowerCase().contains(_search.toLowerCase()) ?? false) || item.platform.toLowerCase().contains(_search.toLowerCase());
    return mf && ms;
  }).toList();

  int _count(String f) => f == 'ALL' ? _history.length : _history.where((h) => h.response.verdict == f).length;

  @override
  Widget build(BuildContext context) {
    final filtered = _filtered;
    return Scaffold(
      backgroundColor: C.bg,
      body: SafeArea(child: Column(children: [
        // Header
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
          child: Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
            const Text('Historique', style: TextStyle(fontSize: 28, fontWeight: FontWeight.w900, color: C.navy)),
            if (_history.isNotEmpty) GestureDetector(onTap: _clear, child: const Text('Effacer', style: TextStyle(fontSize: 14, color: C.fake, fontWeight: FontWeight.w600))),
          ]),
        ),
        const SizedBox(height: 12),

        // Search
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: TextField(
            controller: _ctrl,
            onChanged: (v) => setState(() => _search = v),
            style: const TextStyle(color: C.text, fontSize: 14),
            decoration: InputDecoration(
              hintText: 'Rechercher...',
              hintStyle: const TextStyle(color: C.text3),
              prefixIcon: const Icon(Icons.search_rounded, color: C.text3, size: 20),
              suffixIcon: _search.isNotEmpty ? GestureDetector(onTap: () { _ctrl.clear(); setState(() => _search = ''); }, child: const Icon(Icons.close_rounded, color: C.text3, size: 18)) : null,
              filled: true, fillColor: C.white,
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: C.border)),
              enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: C.border)),
              focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: C.green, width: 2)),
              contentPadding: const EdgeInsets.symmetric(vertical: 12),
            ),
          ),
        ),
        const SizedBox(height: 10),

        // Filters
        SizedBox(
          height: 36,
          child: ListView(scrollDirection: Axis.horizontal, padding: const EdgeInsets.symmetric(horizontal: 16), children: [
            for (final f in [
              {'key': 'ALL', 'label': 'Tout', 'color': C.navy},
              {'key': 'FAKE', 'label': 'Fake', 'color': C.fake},
              {'key': 'DOUBTFUL', 'label': 'Douteux', 'color': C.doubtful},
              {'key': 'RELIABLE', 'label': 'Fiable', 'color': C.reliable},
            ]) ...[
              GestureDetector(
                onTap: () => setState(() => _filter = f['key'] as String),
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 7),
                  decoration: BoxDecoration(
                    color: _filter == f['key'] ? (f['color'] as Color).withOpacity(0.1) : C.white,
                    borderRadius: BorderRadius.circular(100),
                    border: Border.all(color: _filter == f['key'] ? f['color'] as Color : C.border),
                  ),
                  child: Row(children: [
                    Text(f['label'] as String, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: _filter == f['key'] ? f['color'] as Color : C.text3)),
                    if (_history.isNotEmpty) ...[
                      const SizedBox(width: 6),
                      Container(padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1), decoration: BoxDecoration(color: (f['color'] as Color).withOpacity(0.15), borderRadius: BorderRadius.circular(10)),
                        child: Text('${_count(f['key'] as String)}', style: TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: f['color'] as Color))),
                    ],
                  ]),
                ),
              ),
              const SizedBox(width: 8),
            ],
          ]),
        ),
        const SizedBox(height: 12),

        // List
        Expanded(
          child: filtered.isEmpty
              ? EmptyState(title: _search.isNotEmpty ? 'Aucun résultat' : 'Historique vide', subtitle: _search.isNotEmpty ? 'Aucune analyse pour "$_search"' : 'Vos analyses apparaîtront ici.', icon: Icons.history_rounded)
              : ListView.separated(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  itemCount: filtered.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 10),
                  itemBuilder: (_, i) => _HistCard(item: filtered[i]),
                ),
        ),
      ])),
    );
  }
}

class _HistCard extends StatelessWidget {
  final HistoryItem item;
  const _HistCard({required this.item});

  @override
  Widget build(BuildContext context) {
    final verdict = verdictFromString(item.response.verdict);
    final vs = getVS(verdict);
    final sc = scoreColor(item.response.score);
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: C.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: C.border),
        boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.03), blurRadius: 6, offset: const Offset(0, 2))]),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          VerdictBadge(verdict: verdict),
          const SizedBox(width: 8),
          Expanded(child: Text(item.platform, style: const TextStyle(fontSize: 12, color: C.text3))),
          Text(item.relativeDate, style: const TextStyle(fontSize: 11, color: C.text3)),
        ]),
        const SizedBox(height: 10),
        Text(item.text ?? 'Analyse sans texte', maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 13, color: C.text2, height: 1.5)),
        const SizedBox(height: 10),
        Row(children: [
          Expanded(child: Container(height: 6, decoration: BoxDecoration(color: C.bg2, borderRadius: BorderRadius.circular(100)),
            child: FractionallySizedBox(alignment: Alignment.centerLeft, widthFactor: item.response.score,
              child: Container(decoration: BoxDecoration(color: sc, borderRadius: BorderRadius.circular(100)))))),
          const SizedBox(width: 12),
          Text('${(item.response.score * 100).round()}%', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800, color: sc)),
        ]),
        if (item.response.explanation.isNotEmpty) ...[
          const SizedBox(height: 8),
          Text(item.response.explanation, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 12, color: C.text3, height: 1.5)),
        ],
      ]),
    );
  }
}

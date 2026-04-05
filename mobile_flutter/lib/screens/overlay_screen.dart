import 'package:flutter/material.dart';
import '../theme/app_theme.dart';
import '../widgets/common_widgets.dart';

class OverlayScreen extends StatefulWidget {
  const OverlayScreen({super.key});
  @override
  State<OverlayScreen> createState() => _OverlayScreenState();
}

class _OverlayScreenState extends State<OverlayScreen>
    with TickerProviderStateMixin {
  bool _autoAnalyze = true;
  bool _alertFakeOnly = false;
  late AnimationController _demoCtrl;
  late AnimationController _pulseCtrl;
  late Animation<double> _demoAnim;
  late Animation<double> _pulseAnim;

  @override
  void initState() {
    super.initState();
    _demoCtrl = AnimationController(
        duration: const Duration(milliseconds: 600), vsync: this);
    _pulseCtrl = AnimationController(
        duration: const Duration(milliseconds: 900), vsync: this);
    _demoAnim = CurvedAnimation(parent: _demoCtrl, curve: Curves.elasticOut);
    _pulseAnim = Tween<double>(begin: 1.0, end: 1.3).animate(
      CurvedAnimation(parent: _pulseCtrl, curve: Curves.easeInOut),
    );
    _pulseCtrl.repeat(reverse: true);
  }

  @override
  void dispose() {
    _demoCtrl.dispose();
    _pulseCtrl.dispose();
    super.dispose();
  }

  void _showDemo() {
    _demoCtrl.reset();
    _demoCtrl.forward();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: C.bg,
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(height: 8),
              const Text('Overlay & Partage',
                  style: TextStyle(
                      fontSize: 28,
                      fontWeight: FontWeight.w900,
                      color: C.navy)),
              const SizedBox(height: 4),
              const Text('Détection depuis n\'importe quelle app',
                  style: TextStyle(fontSize: 14, color: C.text3)),
              const SizedBox(height: 20),

              // Demo card
              AppCard(
                child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('APERÇU DE LA DÉTECTION',
                          style: TextStyle(
                              fontSize: 11,
                              color: C.text3,
                              fontWeight: FontWeight.w600,
                              letterSpacing: 0.8)),
                      const SizedBox(height: 12),

                      // Demo screen
                      Container(
                        height: 190,
                        decoration: BoxDecoration(
                          color: C.bg,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: C.border),
                        ),
                        child: Stack(children: [
                          // Fake social post
                          Padding(
                            padding: const EdgeInsets.all(14),
                            child: Row(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Container(
                                    width: 36,
                                    height: 36,
                                    decoration: const BoxDecoration(
                                        color: C.bg2, shape: BoxShape.circle),
                                    child: const Center(
                                        child: Text('MK',
                                            style: TextStyle(
                                                fontSize: 12,
                                                fontWeight: FontWeight.w700,
                                                color: C.text2))),
                                  ),
                                  const SizedBox(width: 10),
                                  const Expanded(
                                      child: Column(
                                          crossAxisAlignment:
                                              CrossAxisAlignment.start,
                                          children: [
                                        Text('Mohamed Karim',
                                            style: TextStyle(
                                                fontSize: 13,
                                                fontWeight: FontWeight.w700,
                                                color: C.navy)),
                                        SizedBox(height: 4),
                                        Text(
                                            'URGENT : La 5G cause des mutations génétiques selon une étude secrète...',
                                            style: TextStyle(
                                                fontSize: 12,
                                                color: C.text2,
                                                height: 1.5)),
                                      ])),
                                ]),
                          ),

                          // VerifAI overlay bubble
                          Positioned(
                            bottom: 10,
                            right: 10,
                            child: ScaleTransition(
                              scale: _demoAnim,
                              child: Container(
                                width: 185,
                                padding: const EdgeInsets.all(12),
                                decoration: BoxDecoration(
                                  color: C.white,
                                  borderRadius: BorderRadius.circular(16),
                                  border: Border.all(color: C.border),
                                  boxShadow: [
                                    BoxShadow(
                                        color: Colors.black.withOpacity(0.1),
                                        blurRadius: 16,
                                        offset: const Offset(0, 4))
                                  ],
                                ),
                                child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    children: [
                                      Row(children: [
                                        ScaleTransition(
                                          scale: _pulseAnim,
                                          child: Container(
                                              width: 7,
                                              height: 7,
                                              decoration: const BoxDecoration(
                                                  color: C.green,
                                                  shape: BoxShape.circle)),
                                        ),
                                        const SizedBox(width: 6),
                                        const Text('VERIFAI',
                                            style: TextStyle(
                                                fontSize: 10,
                                                color: C.text3,
                                                fontWeight: FontWeight.w700,
                                                letterSpacing: 0.8)),
                                      ]),
                                      const SizedBox(height: 8),
                                      Row(
                                          mainAxisAlignment:
                                              MainAxisAlignment.spaceBetween,
                                          children: [
                                            Container(
                                              padding:
                                                  const EdgeInsets.symmetric(
                                                      horizontal: 8,
                                                      vertical: 3),
                                              decoration: BoxDecoration(
                                                  color: C.fakeDim,
                                                  borderRadius:
                                                      BorderRadius.circular(
                                                          100)),
                                              child: const Text('FAKE',
                                                  style: TextStyle(
                                                      fontSize: 10,
                                                      fontWeight:
                                                          FontWeight.w700,
                                                      color: C.fakeText)),
                                            ),
                                            const Text('22/100',
                                                style: TextStyle(
                                                    fontSize: 20,
                                                    fontWeight: FontWeight.w900,
                                                    color: C.fake)),
                                          ]),
                                      const SizedBox(height: 6),
                                      Container(
                                        height: 4,
                                        decoration: BoxDecoration(
                                            color: C.bg2,
                                            borderRadius:
                                                BorderRadius.circular(100)),
                                        child: const FractionallySizedBox(
                                          alignment: Alignment.centerLeft,
                                          widthFactor: 0.22,
                                          child: DecoratedBox(
                                              decoration: BoxDecoration(
                                                  color: C.fake,
                                                  borderRadius:
                                                      BorderRadius.all(
                                                          Radius.circular(
                                                              100)))),
                                        ),
                                      ),
                                      const SizedBox(height: 6),
                                      const Text(
                                          'Source non vérifiable. Méfiance !',
                                          style: TextStyle(
                                              fontSize: 10,
                                              color: C.text2,
                                              height: 1.4)),
                                      const SizedBox(height: 8),
                                      Row(children: [
                                        Expanded(
                                            child: Container(
                                          padding: const EdgeInsets.symmetric(
                                              vertical: 5),
                                          decoration: BoxDecoration(
                                              color: C.fakeDim,
                                              borderRadius:
                                                  BorderRadius.circular(8)),
                                          child: const Center(
                                              child: Text('Détails',
                                                  style: TextStyle(
                                                      fontSize: 10,
                                                      fontWeight:
                                                          FontWeight.w700,
                                                      color: C.fakeText))),
                                        )),
                                        const SizedBox(width: 6),
                                        Expanded(
                                            child: Container(
                                          padding: const EdgeInsets.symmetric(
                                              vertical: 5),
                                          decoration: BoxDecoration(
                                              color: C.bg2,
                                              borderRadius:
                                                  BorderRadius.circular(8)),
                                          child: const Center(
                                              child: Text('Ignorer',
                                                  style: TextStyle(
                                                      fontSize: 10,
                                                      color: C.text3))),
                                        )),
                                      ]),
                                    ]),
                              ),
                            ),
                          ),
                        ]),
                      ),
                      const SizedBox(height: 12),

                      // Simulate button
                      GestureDetector(
                        onTap: _showDemo,
                        child: Container(
                          padding: const EdgeInsets.symmetric(vertical: 12),
                          decoration: BoxDecoration(
                            color: C.greenDim,
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(color: C.greenBorder),
                          ),
                          child: const Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Icon(Icons.play_arrow_rounded,
                                    color: C.greenText, size: 20),
                                SizedBox(width: 6),
                                Text('Simuler une détection',
                                    style: TextStyle(
                                        fontSize: 14,
                                        fontWeight: FontWeight.w700,
                                        color: C.greenText)),
                              ]),
                        ),
                      ),
                    ]),
              ),
              const SizedBox(height: 14),

              // Share card
              GestureDetector(
                onTap: () => _showShareInfo(context),
                child: NavyCard(
                  child: Row(children: [
                    Container(
                      width: 46,
                      height: 46,
                      decoration: BoxDecoration(
                          color: Colors.white.withOpacity(0.15),
                          borderRadius: BorderRadius.circular(14)),
                      child: const Icon(Icons.share_rounded,
                          color: Colors.white, size: 22),
                    ),
                    const SizedBox(width: 14),
                    const Expanded(
                        child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                          Text('Analyser depuis une autre app',
                              style: TextStyle(
                                  fontSize: 15,
                                  fontWeight: FontWeight.w700,
                                  color: Colors.white)),
                          SizedBox(height: 3),
                          Text(
                              'Facebook, WhatsApp, Twitter → "Partager" → VerifAI',
                              style: TextStyle(
                                  fontSize: 12, color: Colors.white60)),
                        ])),
                    const Icon(Icons.chevron_right_rounded,
                        color: Colors.white54),
                  ]),
                ),
              ),
              const SizedBox(height: 14),

              // Settings
              AppCard(
                child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const SectionTitle(title: 'Paramètres'),
                      _SettingRow(
                        title: 'Analyse automatique',
                        desc: 'Analyser le contenu dès réception',
                        value: _autoAnalyze,
                        onChanged: (v) => setState(() => _autoAnalyze = v),
                      ),
                      const Divider(color: C.border, height: 1),
                      _SettingRow(
                        title: 'Alertes FAKE uniquement',
                        desc: 'Ignorer les contenus "Douteux"',
                        value: _alertFakeOnly,
                        onChanged: (v) => setState(() => _alertFakeOnly = v),
                      ),
                    ]),
              ),
              const SizedBox(height: 14),

              // How it works
              AppCard(
                child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const SectionTitle(title: 'Comment ça fonctionne'),
                      ..._steps.asMap().entries.map((e) => _StepRow(
                          num: e.key + 1,
                          title: e.value['title']!,
                          desc: e.value['desc']!)),
                    ]),
              ),
              const SizedBox(height: 40),
            ],
          ),
        ),
      ),
    );
  }

  void _showShareInfo(BuildContext context) {
    showDialog(
      context: context,
      builder: (_) => AlertDialog(
        backgroundColor: C.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: const Text('Partage entrant',
            style: TextStyle(color: C.navy, fontWeight: FontWeight.w700)),
        content: const Text(
          'Depuis Facebook ou WhatsApp :\n1. Appuie sur "Partager"\n2. Cherche VerifAI dans la liste\n3. Le contenu sera analysé automatiquement',
          style: TextStyle(color: C.text2, height: 1.6),
        ),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('OK',
                  style:
                      TextStyle(color: C.green, fontWeight: FontWeight.w700))),
        ],
      ),
    );
  }
}

const _steps = [
  {
    'title': 'Partage entrant',
    'desc':
        'Depuis Facebook ou WhatsApp, appuie sur "Partager" puis choisis VerifAI.'
  },
  {
    'title': 'Envoi au backend',
    'desc': 'Le texte et l\'image sont envoyés à l\'API FastAPI sur ton PC.'
  },
  {
    'title': 'Analyse multi-IA',
    'desc':
        'LLaMA3 + vérification source analysent le contenu en quelques secondes.'
  },
  {
    'title': 'Résultat immédiat',
    'desc':
        'Score + explication simple + signaux détectés directement dans l\'app.'
  },
];

class _StepRow extends StatelessWidget {
  final int num;
  final String title;
  final String desc;
  const _StepRow({required this.num, required this.title, required this.desc});

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 10),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Container(
            width: 28,
            height: 28,
            decoration: BoxDecoration(
                color: C.navy, borderRadius: BorderRadius.circular(100)),
            child: Center(
                child: Text('$num',
                    style: const TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w800,
                        color: Colors.white))),
          ),
          const SizedBox(width: 12),
          Expanded(
              child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                Text(title,
                    style: const TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w700,
                        color: C.navy)),
                const SizedBox(height: 2),
                Text(desc,
                    style: const TextStyle(
                        fontSize: 12, color: C.text3, height: 1.5)),
              ])),
        ]),
      );
}

class _SettingRow extends StatelessWidget {
  final String title;
  final String desc;
  final bool value;
  final ValueChanged<bool> onChanged;
  const _SettingRow(
      {required this.title,
      required this.desc,
      required this.value,
      required this.onChanged});

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 12),
        child: Row(children: [
          Expanded(
              child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                Text(title,
                    style: const TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w600,
                        color: C.navy)),
                const SizedBox(height: 2),
                Text(desc,
                    style: const TextStyle(
                        fontSize: 12, color: C.text3, height: 1.5)),
              ])),
          Switch(
              value: value,
              onChanged: onChanged,
              activeThumbColor: C.green,
              activeTrackColor: C.greenDim),
        ]),
      );
}

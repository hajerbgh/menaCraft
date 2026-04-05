import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../services/history_service.dart';
import '../theme/app_theme.dart';
import '../widgets/common_widgets.dart';

const _platforms = ['Facebook', 'Twitter', 'Instagram', 'WhatsApp', 'TikTok', 'Autre'];

const _presets = [
  {'mode': 'text',  'label': 'Santé',     'text': 'Ce vaccin cause des effets secondaires mortels selon des médecins indépendants.'},
  {'mode': 'text',  'label': 'Politique', 'text': 'Le président a signé un décret secret pour supprimer les retraites dès 2025.'},
  {'mode': 'text',  'label': '5G',        'text': 'La 5G émet des radiations qui détruisent l\'ADN humain selon une étude confidentielle.'},
  {'mode': 'image', 'label': 'Image IA',  'image': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Cat03.jpg/1200px-Cat03.jpg', 'text': 'Photo virale partagée sur les réseaux'},
  {'mode': 'video', 'label': 'Deepfake',  'video': 'https://www.youtube.com/watch?v=cQ54GDm1eL0', 'text': 'Vidéo deepfake détectée par VerifAI'},
];

class AnalyzeScreen extends StatefulWidget {
  final String? sharedText;
  const AnalyzeScreen({super.key, this.sharedText});
  @override
  State<AnalyzeScreen> createState() => _AnalyzeScreenState();
}

class _AnalyzeScreenState extends State<AnalyzeScreen> {
  final _textCtrl    = TextEditingController();
  final _sourceCtrl  = TextEditingController();
  final _accountCtrl = TextEditingController();
  final _imageCtrl   = TextEditingController();
  final _videoCtrl   = TextEditingController();
  final _scroll      = ScrollController();

  String _platform     = 'Facebook';
  bool   _showPlatforms = false;
  bool   _loading      = false;
  int    _mode         = 0; // 0=Texte, 1=Image, 2=Vidéo
  AnalyzeResponse? _result;

  @override
  void initState() {
    super.initState();
    if (widget.sharedText != null) _textCtrl.text = widget.sharedText!;
  }

  @override
  void dispose() {
    _textCtrl.dispose(); _sourceCtrl.dispose(); _accountCtrl.dispose();
    _imageCtrl.dispose(); _videoCtrl.dispose(); _scroll.dispose();
    super.dispose();
  }

  bool get _canAnalyze {
    if (_mode == 0) return _textCtrl.text.trim().isNotEmpty;
    if (_mode == 1) return _imageCtrl.text.trim().isNotEmpty;
    if (_mode == 2) return _videoCtrl.text.trim().isNotEmpty;
    return false;
  }

  Future<void> _analyze() async {
    if (!_canAnalyze) {
      final hints = ['un texte à analyser', 'une URL d\'image (https://...)', 'une URL YouTube ou vidéo'];
      _showDialog('Contenu requis', 'Entrez ${hints[_mode]}.');
      return;
    }
    setState(() { _loading = true; _result = null; });
    try {
      final res = await ApiService.analyze(
        text:        _textCtrl.text.trim().isNotEmpty ? _textCtrl.text.trim() : null,
        imageUrl:    _mode == 1 ? _imageCtrl.text.trim() : null,
        videoUrl:    _mode == 2 ? _videoCtrl.text.trim() : null,
        sourceUrl:   _sourceCtrl.text.trim(),
        accountName: _accountCtrl.text.trim(),
        platform:    _platform,
        lang:        'fr',
      );
      setState(() => _result = res);
      await HistoryService.save(HistoryItem(
        id:        DateTime.now().millisecondsSinceEpoch.toString(),
        timestamp: DateTime.now(),
        text:      _textCtrl.text.trim().isNotEmpty
                     ? _textCtrl.text.trim()
                     : (_mode == 1 ? _imageCtrl.text.trim() : _videoCtrl.text.trim()),
        platform:  _platform,
        response:  res,
      ));
      await Future.delayed(const Duration(milliseconds: 100));
      _scroll.animateTo(_scroll.position.maxScrollExtent,
          duration: const Duration(milliseconds: 500), curve: Curves.easeOut);
    } catch (e) {
      _showDialog('Erreur de connexion',
          'Impossible de joindre le serveur.\n\nVérifie que :\n• Le backend Python est lancé\n• L\'IP dans api_service.dart est correcte\n• Ton téléphone et ton PC sont sur le même WiFi');
    } finally {
      setState(() => _loading = false);
    }
  }

  void _applyPreset(Map<String, String> p) {
    setState(() {
      _textCtrl.clear(); _imageCtrl.clear(); _videoCtrl.clear();
      _result = null;
      if (p['mode'] == 'image') {
        _mode = 1;
        _imageCtrl.text = p['image'] ?? '';
        if (p['text'] != null) _textCtrl.text = p['text']!;
      } else if (p['mode'] == 'video') {
        _mode = 2;
        _videoCtrl.text = p['video'] ?? '';
        if (p['text'] != null) _textCtrl.text = p['text']!;
      } else {
        _mode = 0;
        _textCtrl.text = p['text'] ?? '';
      }
    });
  }

  void _showDialog(String title, String msg) => showDialog(
    context: context,
    builder: (_) => AlertDialog(
      backgroundColor: C.white,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      title: Text(title, style: const TextStyle(color: C.navy, fontWeight: FontWeight.w700)),
      content: Text(msg, style: const TextStyle(color: C.text2, height: 1.5)),
      actions: [TextButton(onPressed: () => Navigator.pop(context),
          child: const Text('OK', style: TextStyle(color: C.green, fontWeight: FontWeight.w700)))],
    ),
  );

  void _reset() => setState(() {
    _textCtrl.clear(); _sourceCtrl.clear(); _accountCtrl.clear();
    _imageCtrl.clear(); _videoCtrl.clear();
    _result = null;
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: C.bg,
      body: SafeArea(
        child: SingleChildScrollView(
          controller: _scroll,
          padding: const EdgeInsets.all(16),
          keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            const SizedBox(height: 8),
            // Header
            Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
              Row(children: [
                Container(
                    width: 40, height: 40,
                    decoration: BoxDecoration(color: C.navy, borderRadius: BorderRadius.circular(12)),
                    child: const Icon(Icons.verified_rounded, color: C.green, size: 22)),
                const SizedBox(width: 10),
                RichText(text: const TextSpan(
                    text: 'Verif',
                    style: TextStyle(fontSize: 26, fontWeight: FontWeight.w900, color: C.navy),
                    children: [TextSpan(text: 'AI', style: TextStyle(color: C.green))])),
              ]),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                decoration: BoxDecoration(color: C.greenDim, borderRadius: BorderRadius.circular(100)),
                child: const Row(children: [
                  Icon(Icons.circle, color: C.green, size: 8),
                  SizedBox(width: 6),
                  Text('En ligne', style: TextStyle(fontSize: 12, color: C.greenText, fontWeight: FontWeight.w600)),
                ]),
              ),
            ]),
            const SizedBox(height: 20),

            // Hero card
            NavyCard(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              const Text('Vérifiez la véracité',
                  style: TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: Colors.white, height: 1.2)),
              RichText(text: const TextSpan(
                  text: 'en 1 ',
                  style: TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: Colors.white),
                  children: [TextSpan(text: 'clic !', style: TextStyle(color: C.green))])),
              const SizedBox(height: 8),
              const Text('Texte, image ou vidéo — détectez les fake news et deepfakes grâce à l\'IA.',
                  style: TextStyle(fontSize: 13, color: Colors.white60, height: 1.5)),
            ])),
            const SizedBox(height: 16),

            // Mode toggle
            Container(
              padding: const EdgeInsets.all(4),
              decoration: BoxDecoration(color: C.white, borderRadius: BorderRadius.circular(14), border: Border.all(color: C.border)),
              child: Row(children: [
                _ModeBtn(label: 'Texte',  icon: Icons.article_outlined,         index: 0, current: _mode, onTap: () => setState(() { _mode = 0; _result = null; })),
                _ModeBtn(label: 'Image',  icon: Icons.image_outlined,           index: 1, current: _mode, onTap: () => setState(() { _mode = 1; _result = null; })),
                _ModeBtn(label: 'Vidéo',  icon: Icons.play_circle_outline_rounded, index: 2, current: _mode, onTap: () => setState(() { _mode = 2; _result = null; })),
              ]),
            ),
            const SizedBox(height: 14),

            // Presets
            SizedBox(
              height: 36,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                itemCount: _presets.length,
                separatorBuilder: (_, __) => const SizedBox(width: 8),
                itemBuilder: (_, i) {
                  final p = _presets[i];
                  return GestureDetector(
                    onTap: () => _applyPreset(Map<String, String>.from(p)),
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                      decoration: BoxDecoration(
                          color: C.white, borderRadius: BorderRadius.circular(100), border: Border.all(color: C.border)),
                      child: Row(children: [
                        Icon(p['mode'] == 'image' ? Icons.image_outlined : p['mode'] == 'video' ? Icons.play_circle_outline_rounded : Icons.article_outlined,
                            size: 14, color: C.text3),
                        const SizedBox(width: 4),
                        Text(p['label']!, style: const TextStyle(fontSize: 13, color: C.text2, fontWeight: FontWeight.w500)),
                      ]),
                    ),
                  );
                },
              ),
            ),
            const SizedBox(height: 14),

            // Input card
            AppCard(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              // Image URL input
              if (_mode == 1) ...[
                const Text('URL de l\'image', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: C.navy)),
                const SizedBox(height: 8),
                _urlField(_imageCtrl, 'https://exemple.com/image.jpg', Icons.image_outlined),
                const SizedBox(height: 10),
                const Text('Légende / contexte (optionnel)', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: C.navy)),
                const SizedBox(height: 8),
                _textArea(_textCtrl, 'Décrivez le contexte de l\'image...', 3),
              ]
              // Video URL input
              else if (_mode == 2) ...[
                const Text('URL de la vidéo / YouTube', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: C.navy)),
                const SizedBox(height: 8),
                _urlField(_videoCtrl, 'https://youtube.com/watch?v=...', Icons.play_circle_outline_rounded),
                const SizedBox(height: 10),
                const Text('Titre / contexte (optionnel)', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: C.navy)),
                const SizedBox(height: 8),
                _textArea(_textCtrl, 'Titre de la vidéo ou contexte...', 3),
              ]
              // Text input
              else ...[
                const Text('Contenu à vérifier', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: C.navy)),
                const SizedBox(height: 8),
                _textArea(_textCtrl, 'Collez un texte, titre d\'article ou affirmation...', 5),
              ],

              const SizedBox(height: 10),

              // Platform + account
              Row(children: [
                GestureDetector(
                  onTap: () => setState(() => _showPlatforms = !_showPlatforms),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                    decoration: BoxDecoration(color: C.bg, borderRadius: BorderRadius.circular(10), border: Border.all(color: C.border)),
                    child: Row(children: [
                      Text(_platform, style: const TextStyle(fontSize: 13, color: C.text, fontWeight: FontWeight.w500)),
                      const SizedBox(width: 4),
                      Icon(_showPlatforms ? Icons.expand_less_rounded : Icons.expand_more_rounded, color: C.text3, size: 18),
                    ]),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(child: _miniField(_accountCtrl, '@compte')),
              ]),

              if (_showPlatforms) ...[
                const SizedBox(height: 8),
                Container(
                  decoration: BoxDecoration(color: C.bg, borderRadius: BorderRadius.circular(12), border: Border.all(color: C.border)),
                  child: Column(children: _platforms.map((p) => GestureDetector(
                    onTap: () => setState(() { _platform = p; _showPlatforms = false; }),
                    child: Container(
                      width: double.infinity,
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
                      decoration: BoxDecoration(
                          color: p == _platform ? C.greenDim : Colors.transparent,
                          borderRadius: BorderRadius.circular(12)),
                      child: Text(p, style: TextStyle(fontSize: 14,
                          color: p == _platform ? C.greenText : C.text2,
                          fontWeight: p == _platform ? FontWeight.w700 : FontWeight.normal)),
                    ),
                  )).toList()),
                ),
              ],

              const SizedBox(height: 8),
              _miniField(_sourceCtrl, 'URL source (optionnel)'),
            ])),
            const SizedBox(height: 14),

            PrimaryBtn(
              label: _loading ? 'Analyse en cours...' : 'Vérifier maintenant',
              icon: Icons.verified_user_rounded,
              loading: _loading,
              onPressed: _analyze,
            ),

            // Results
            if (_result != null) ...[
              const SizedBox(height: 16),
              ResultCard(
                score: _result!.score,
                verdict: verdictFromString(_result!.verdict),
                explanation: simplifyExplanation(_result!.explanation, verdictFromString(_result!.verdict), _result!.score),
              ),
              const SizedBox(height: 10),
              if (_result!.sourceScore != null || _result!.contentScore != null ||
                  _result!.deepfakeScore != null || _result!.visionScore != null)
                Row(children: [
                  if (_result!.deepfakeScore != null) ...[
                    AxisCard(label: 'Deepfake/IA', score: _result!.deepfakeScore!, icon: Icons.face_retouching_natural_rounded),
                    const SizedBox(width: 8),
                  ],
                  if (_result!.visionScore != null) ...[
                    AxisCard(label: 'Vision', score: _result!.visionScore!, icon: Icons.remove_red_eye_outlined),
                    const SizedBox(width: 8),
                  ],
                  if (_result!.contentScore != null) ...[
                    AxisCard(label: 'Contenu', score: _result!.contentScore!, icon: Icons.article_outlined),
                    const SizedBox(width: 8),
                  ],
                  if (_result!.sourceScore != null)
                    AxisCard(label: 'Source', score: _result!.sourceScore!, icon: Icons.link_rounded),
                ]),
              if (_result!.flags.isNotEmpty) ...[
                const SizedBox(height: 10),
                AppCard(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  const Text('Signaux détectés', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: C.navy)),
                  const SizedBox(height: 10),
                  ..._result!.flags.map((f) => FlagItem(text: f)),
                ])),
              ],
              const SizedBox(height: 12),
              Row(children: [
                Expanded(child: OutlinedButton.icon(
                  onPressed: _reset,
                  icon: const Icon(Icons.refresh_rounded, size: 18),
                  label: const Text('Nouvelle analyse'),
                  style: OutlinedButton.styleFrom(
                      foregroundColor: C.navy, side: const BorderSide(color: C.border),
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
                )),
                const SizedBox(width: 8),
                Expanded(child: ElevatedButton.icon(
                  onPressed: () {},
                  icon: const Icon(Icons.share_rounded, size: 18),
                  label: const Text('Partager'),
                  style: ElevatedButton.styleFrom(
                      backgroundColor: C.navy, foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      elevation: 0),
                )),
              ]),
            ],
            const SizedBox(height: 60),
          ]),
        ),
      ),
    );
  }

  Widget _textArea(TextEditingController ctrl, String hint, int lines) => TextField(
    controller: ctrl, maxLines: lines,
    style: const TextStyle(color: C.text, fontSize: 14, height: 1.5),
    decoration: InputDecoration(
      hintText: hint, hintStyle: const TextStyle(color: C.text3, fontSize: 13),
      filled: true, fillColor: C.bg,
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: C.border)),
      enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: C.border)),
      focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: C.green, width: 2)),
      contentPadding: const EdgeInsets.all(12),
    ),
  );

  Widget _urlField(TextEditingController ctrl, String hint, IconData icon) => TextField(
    controller: ctrl,
    keyboardType: TextInputType.url,
    style: const TextStyle(color: C.text, fontSize: 13),
    decoration: InputDecoration(
      hintText: hint, hintStyle: const TextStyle(color: C.text3, fontSize: 13),
      prefixIcon: Icon(icon, color: C.text3, size: 20),
      filled: true, fillColor: C.bg,
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: C.border)),
      enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: C.border)),
      focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: C.green, width: 2)),
      contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
    ),
  );

  Widget _miniField(TextEditingController ctrl, String hint) => TextField(
    controller: ctrl,
    style: const TextStyle(color: C.text, fontSize: 13),
    decoration: InputDecoration(
      hintText: hint, hintStyle: const TextStyle(color: C.text3, fontSize: 13),
      filled: true, fillColor: C.bg,
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(10), borderSide: const BorderSide(color: C.border)),
      enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(10), borderSide: const BorderSide(color: C.border)),
      focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(10), borderSide: const BorderSide(color: C.green, width: 2)),
      contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
    ),
  );
}

class _ModeBtn extends StatelessWidget {
  final String label;
  final IconData icon;
  final int index, current;
  final VoidCallback onTap;
  const _ModeBtn({required this.label, required this.icon, required this.index, required this.current, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final active = index == current;
    return Expanded(
      child: GestureDetector(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 10),
          decoration: BoxDecoration(
              color: active ? C.navy : Colors.transparent,
              borderRadius: BorderRadius.circular(10)),
          child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
            Icon(icon, size: 16, color: active ? C.green : C.text3),
            const SizedBox(width: 6),
            Text(label, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: active ? Colors.white : C.text3)),
          ]),
        ),
      ),
    );
  }
}

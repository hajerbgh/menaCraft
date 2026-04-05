import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import 'api_service.dart';

class HistoryItem {
  final String id;
  final DateTime timestamp;
  final String? text;
  final String platform;
  final AnalyzeResponse response;

  HistoryItem(
      {required this.id,
      required this.timestamp,
      this.text,
      required this.platform,
      required this.response});

  Map<String, dynamic> toJson() => {
        'id': id,
        'timestamp': timestamp.toIso8601String(),
        'text': text,
        'platform': platform,
        'verdict': response.verdict,
        'score': response.score,
        'explanation': response.explanation,
        'flags': response.flags,
      };

  factory HistoryItem.fromJson(Map<String, dynamic> j) => HistoryItem(
        id: j['id'],
        timestamp: DateTime.parse(j['timestamp']),
        text: j['text'],
        platform: j['platform'] ?? '',
        response: AnalyzeResponse(
          verdict:     j['verdict'],
          score:       (j['score'] as num).toDouble(),
          confidence:  j['confidence'] ?? 'medium',
          contentType: j['content_type'] ?? 'text',
          flags:       List<String>.from(j['flags'] ?? []),
          explanation: j['explanation'] ?? '',
        ),
      );

  String get relativeDate {
    final diff = DateTime.now().difference(timestamp);
    if (diff.inMinutes < 1) return "à l'instant";
    if (diff.inMinutes < 60) return 'il y a ${diff.inMinutes}min';
    if (diff.inHours < 24) return 'il y a ${diff.inHours}h';
    return 'il y a ${diff.inDays}j';
  }
}

class HistoryService {
  static const _key = 'verifai_history_v2';

  static Future<List<HistoryItem>> get() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_key);
    if (raw == null) return [];
    return (jsonDecode(raw) as List)
        .map((e) => HistoryItem.fromJson(e))
        .toList();
  }

  static Future<void> save(HistoryItem item) async {
    final prefs = await SharedPreferences.getInstance();
    final list = await get();
    list.insert(0, item);
    await prefs.setString(
        _key, jsonEncode(list.take(100).map((e) => e.toJson()).toList()));
  }

  static Future<void> clear() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_key);
  }

  static Future<Map<String, dynamic>> stats() async {
    final h = await get();
    final total = h.length;
    final fakes = h.where((x) => x.response.verdict == 'FAKE').length;
    final doubtful = h.where((x) => x.response.verdict == 'DOUBTFUL').length;
    final reliable = h.where((x) => x.response.verdict == 'RELIABLE').length;
    final days = List.generate(7, (i) {
      final d = DateTime.now().subtract(Duration(days: 6 - i));
      final labels = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
      return {
        'label': labels[d.weekday % 7],
        'count': h
            .where(
                (x) => x.timestamp.day == d.day && x.timestamp.month == d.month)
            .length
      };
    });
    return {
      'total': total,
      'fakes': fakes,
      'doubtful': doubtful,
      'reliable': reliable,
      'fakeRate': total > 0 ? (fakes / total * 100).round() : 0,
      'days': days
    };
  }
}

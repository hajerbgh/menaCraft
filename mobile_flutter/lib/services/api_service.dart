import 'dart:convert';
import 'package:http/http.dart' as http;

const String baseUrl = 'http://10.235.243.8:8000';

class AnalyzeResponse {
  final String verdict;
  final double score;
  final String confidence;
  final String contentType;
  final List<String> flags;
  final String explanation;
  final double? deepfakeScore;
  final double? visionScore;
  final double? sourceScore;
  final double? contentScore;

  AnalyzeResponse({
    required this.verdict,
    required this.score,
    required this.confidence,
    required this.contentType,
    required this.flags,
    required this.explanation,
    this.deepfakeScore,
    this.visionScore,
    this.sourceScore,
    this.contentScore,
  });

  factory AnalyzeResponse.fromJson(Map<String, dynamic> json) {
    final svc = json['service_scores'] as Map<String, dynamic>?;
    return AnalyzeResponse(
      verdict: json['verdict'] ?? 'FAKE',
      score: (json['score'] as num).toDouble(),
      confidence: json['confidence'] ?? 'medium',
      contentType: json['content_type'] ?? 'text',
      flags: List<String>.from(json['flags'] ?? []),
      explanation: json['explanation'] ?? '',
      deepfakeScore: svc?['deepfake'] != null
          ? (svc!['deepfake'] as num).toDouble()
          : null,
      visionScore:
          svc?['vision'] != null ? (svc!['vision'] as num).toDouble() : null,
      sourceScore:
          svc?['source'] != null ? (svc!['source'] as num).toDouble() : null,
      contentScore:
          svc?['content'] != null ? (svc!['content'] as num).toDouble() : null,
    );
  }
}

class ApiService {
  static Future<AnalyzeResponse> analyze({
    String? text,
    String? imageUrl,
    String? videoUrl,
    String? sourceUrl,
    String? accountName,
    String platform = 'Facebook',
    String lang = 'fr',
  }) async {
    final response = await http
        .post(
          Uri.parse('$baseUrl/api/v1/analyze'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode({
            if (text != null && text.isNotEmpty) 'text': text,
            if (imageUrl != null && imageUrl.isNotEmpty) 'image_url': imageUrl,
            if (videoUrl != null && videoUrl.isNotEmpty) 'video_url': videoUrl,
            if (sourceUrl != null && sourceUrl.isNotEmpty)
              'source_url': sourceUrl,
            if (accountName != null && accountName.isNotEmpty)
              'account_name': accountName,
            'platform': platform,
            'lang': lang,
          }),
        )
        .timeout(const Duration(seconds: 30));

    if (response.statusCode == 200) {
      return AnalyzeResponse.fromJson(jsonDecode(response.body));
    }
    throw Exception('Erreur serveur ${response.statusCode}');
  }

  static Future<bool> checkHealth() async {
    try {
      final r = await http
          .get(Uri.parse('$baseUrl/health'))
          .timeout(const Duration(seconds: 5));
      return r.statusCode == 200;
    } catch (_) {
      return false;
    }
  }
}

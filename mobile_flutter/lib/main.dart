import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'screens/analyze_screen.dart';
import 'screens/dashboard_screen.dart';
import 'screens/overlay_screen.dart';
import 'screens/history_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);
  SystemChrome.setSystemUIOverlayStyle(const SystemUiOverlayStyle(
    statusBarColor: Colors.transparent,
    statusBarIconBrightness: Brightness.dark,
    systemNavigationBarColor: Color(0xFFFFFFFF),
    systemNavigationBarIconBrightness: Brightness.dark,
  ));
  runApp(const VerifAIApp());
}

class VerifAIApp extends StatelessWidget {
  const VerifAIApp({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'VerifAI',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          brightness: Brightness.light,
          scaffoldBackgroundColor: const Color(0xFFF4F7FB),
          colorScheme: const ColorScheme.light(primary: Color(0xFF00C896)),
        ),
        home: const MainShell(),
      );
}

class MainShell extends StatefulWidget {
  const MainShell({super.key});
  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  int _index = 0;

  @override
  Widget build(BuildContext context) {
    final screens = [
      const AnalyzeScreen(),
      const DashboardScreen(),
      const OverlayScreen(),
      const HistoryScreen(),
    ];
    final tabs = [
      {
        'label': 'Analyser',
        'icon': Icons.verified_user_outlined,
        'active': Icons.verified_user_rounded
      },
      {
        'label': 'Stats',
        'icon': Icons.bar_chart_outlined,
        'active': Icons.bar_chart_rounded
      },
      {
        'label': 'Overlay',
        'icon': Icons.layers_outlined,
        'active': Icons.layers_rounded
      },
      {
        'label': 'Historique',
        'icon': Icons.history_outlined,
        'active': Icons.history_rounded
      },
    ];

    return Scaffold(
      backgroundColor: const Color(0xFFF4F7FB),
      body: IndexedStack(index: _index, children: screens),
      bottomNavigationBar: Container(
        decoration: const BoxDecoration(
          color: Colors.white,
          border: Border(top: BorderSide(color: Color(0xFFE2E8F0))),
        ),
        child: SafeArea(
          child: SizedBox(
            height: 62,
            child: Row(
              children: tabs.asMap().entries.map((e) {
                final i = e.key;
                final isActive = _index == i;
                return Expanded(
                  child: GestureDetector(
                    behavior: HitTestBehavior.opaque,
                    onTap: () => setState(() => _index = i),
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 200),
                      margin: const EdgeInsets.symmetric(
                          horizontal: 6, vertical: 8),
                      padding: const EdgeInsets.symmetric(vertical: 6),
                      decoration: BoxDecoration(
                        color: isActive
                            ? const Color(0x1500C896)
                            : Colors.transparent,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Column(mainAxisSize: MainAxisSize.min, children: [
                        Icon(
                            isActive
                                ? e.value['active'] as IconData
                                : e.value['icon'] as IconData,
                            color: isActive
                                ? const Color(0xFF00C896)
                                : const Color(0xFF8A96A8),
                            size: 22),
                        const SizedBox(height: 3),
                        Text(e.value['label'] as String,
                            style: TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w700,
                                color: isActive
                                    ? const Color(0xFF007A5E)
                                    : const Color(0xFF8A96A8))),
                      ]),
                    ),
                  ),
                );
              }).toList(),
            ),
          ),
        ),
      ),
    );
  }
}

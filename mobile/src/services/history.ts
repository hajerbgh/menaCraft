import AsyncStorage from '@react-native-async-storage/async-storage';
import { HistoryItem } from './api';
const HISTORY_KEY = '@verifai_history';
export const saveToHistory = async (item: HistoryItem) => { try { const existing = await getHistory(); await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify([item, ...existing].slice(0, 100))); } catch (e) { console.error(e); } };
export const getHistory = async (): Promise<HistoryItem[]> => { try { const raw = await AsyncStorage.getItem(HISTORY_KEY); return raw ? JSON.parse(raw) : []; } catch { return []; } };
export const clearHistory = async () => { await AsyncStorage.removeItem(HISTORY_KEY); };
export const getStats = async () => {
  const history = await getHistory();
  const total = history.length, fakes = history.filter(h => h.response.verdict === 'FAKE').length, doubtful = history.filter(h => h.response.verdict === 'DOUBTFUL').length, reliable = history.filter(h => h.response.verdict === 'RELIABLE').length;
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return { label: ['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'][d.getDay()], count: history.filter(h => new Date(h.timestamp).toDateString() === d.toDateString()).length }; });
  return { total, fakes, doubtful, reliable, fakeRate: total > 0 ? Math.round((fakes / total) * 100) : 0, days };
};
export const formatRelativeDate = (iso: string) => { try { const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000); if (diff < 1) return "à l'instant"; if (diff < 60) return `il y a ${diff}min`; if (diff < 1440) return `il y a ${Math.floor(diff/60)}h`; return `il y a ${Math.floor(diff/1440)}j`; } catch { return ''; } };
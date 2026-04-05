import axios from 'axios';
export const BASE_URL = 'http://192.168.1.95:8000';
export interface AnalyzeRequest { text?: string; image_url?: string; video_url?: string; source_url?: string; account_name?: string; platform?: string; lang?: string; }
export interface ServiceResult { score: number; flags: string[]; detail?: string; }
export interface AnalyzeResponse { verdict: 'RELIABLE' | 'DOUBTFUL' | 'FAKE'; label: string; score: number; confidence: 'high' | 'medium' | 'low'; flags: string[]; explanation: string; content_type: 'text' | 'image' | 'video' | 'mixed'; service_scores?: { deepfake?: number; vision?: number; content?: number; source?: number; }; }
export interface HistoryItem { id: string; timestamp: string; text?: string; platform?: string; response: AnalyzeResponse; }
const api = axios.create({ baseURL: BASE_URL, timeout: 30000, headers: { 'Content-Type': 'application/json' } });
export const analyzeContent = async (req: AnalyzeRequest): Promise<AnalyzeResponse> => { const { data } = await api.post<AnalyzeResponse>('/api/v1/analyze', req); return data; };
export const checkHealth = async (): Promise<boolean> => { try { await api.get('/health'); return true; } catch { return false; } };
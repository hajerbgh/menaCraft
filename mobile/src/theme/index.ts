export const Colors = {
  bg: '#0A0D14', bg2: '#111520', bg3: '#181D2B', bg4: '#1F2536',
  accent: '#00E5A0', accentDim: 'rgba(0,229,160,0.12)', accentBorder: 'rgba(0,229,160,0.25)',
  blue: '#0090FF', blueDim: 'rgba(0,144,255,0.12)',
  reliable: '#00E5A0', reliableDim: 'rgba(0,229,160,0.12)', reliableBorder: 'rgba(0,229,160,0.25)',
  doubtful: '#FF8C42', doubtfulDim: 'rgba(255,140,66,0.15)', doubtfulBorder: 'rgba(255,140,66,0.25)',
  fake: '#FF4D6A', fakeDim: 'rgba(255,77,106,0.15)', fakeBorder: 'rgba(255,77,106,0.25)',
  text: '#F0F2F8', text2: '#8B92A8', text3: '#545C72',
  border: 'rgba(255,255,255,0.07)', borderStrong: 'rgba(255,255,255,0.12)',
};
export const Spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 };
export const Radius = { sm: 8, md: 12, lg: 16, xl: 20, full: 999 };
export type Verdict = 'RELIABLE' | 'DOUBTFUL' | 'FAKE';
export const getVerdictColors = (verdict: Verdict) => {
  switch (verdict) {
    case 'RELIABLE': return { color: Colors.reliable, bg: Colors.reliableDim, border: Colors.reliableBorder, label: 'FIABLE' };
    case 'DOUBTFUL': return { color: Colors.doubtful, bg: Colors.doubtfulDim, border: Colors.doubtfulBorder, label: 'DOUTEUX' };
    case 'FAKE': return { color: Colors.fake, bg: Colors.fakeDim, border: Colors.fakeBorder, label: 'FAKE' };
  }
};
export const getScoreColor = (score: number) => score >= 75 ? Colors.reliable : score >= 40 ? Colors.doubtful : Colors.fake;
export const getVerdict = (score: number): Verdict => score >= 75 ? 'RELIABLE' : score >= 40 ? 'DOUBTFUL' : 'FAKE';
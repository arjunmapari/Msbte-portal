export const BRANCHES = [
  { code: 'AU', name: 'Automobile Engineering', short: 'Auto', iconName: 'Car', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
  { code: 'CE', name: 'Civil Engineering', short: 'Civil', iconName: 'Building2', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
  { code: 'CH', name: 'Chemical Engineering', short: 'Chemical', iconName: 'FlaskConical', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
  { code: 'CO', name: 'Computer Engineering', short: 'Computer', iconName: 'Cpu', color: '#2563EB', bg: '#EFF6FF', dark: '#142B4A' },
  { code: 'EE', name: 'Electrical Engineering', short: 'Electrical', iconName: 'Zap', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
  { code: 'ET', name: 'Electronics & Telecommunication', short: 'E&TC', iconName: 'Radio', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
  { code: 'ME', name: 'Mechanical Engineering', short: 'Mechanical', iconName: 'Cog', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
  { code: 'IC', name: 'Instrumentation', short: 'Instrum.', iconName: 'SlidersHorizontal', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
  { code: 'IE', name: 'Industrial Electronics', short: 'Ind.Elec', iconName: 'CircuitBoard', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
  { code: 'DE', name: 'Digital Electronics', short: 'Digital', iconName: 'Radio', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
  { code: 'FC', name: 'Fashion Technology', short: 'Fashion', iconName: 'Layers', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
  { code: 'MU', name: 'Medical Electronics', short: 'MedElec', iconName: 'CircuitBoard', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
  { code: 'PG', name: 'Production Engineering', short: 'Production', iconName: 'Cog', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
  { code: 'TX', name: 'Textile Technology', short: 'Textile', iconName: 'Layers', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
  { code: 'PE', name: 'Production Engineering', short: 'Prod.', iconName: 'Cog', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
  { code: 'AE', name: 'Agricultural Engineering', short: 'Agri', iconName: 'Globe', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
];

export const MODEL_ANSWER_BRANCHES = BRANCHES.filter(b =>
  !['CT', 'IC', 'IE', 'DE', 'AE', 'MN', 'FC', 'MU', 'PG', 'TX', 'PE', 'TM'].includes(b.code)
);

export const MBRANCHES = [
  { code: 'CO', name: 'Computer Engineering', iconName: 'Cpu', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
  { code: 'CE', name: 'Civil Engineering', iconName: 'Building2', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
  { code: 'ME', name: 'Mechanical Engineering', iconName: 'Cog', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
  { code: 'EJ', name: 'Electronics Engineering', iconName: 'CircuitBoard', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
  { code: 'EE', name: 'Electrical Engineering', iconName: 'Zap', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
  { code: 'AI', name: 'Artificial Intelligence', iconName: 'Bot', color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36' },
];

export const SYLLABUS_BRANCHES = [
  { code: 'CO', name: 'Computer Engineering', iconName: 'Cpu' },
  { code: 'CH', name: 'Chemical Engineering', iconName: 'FlaskConical' },
  { code: 'AU', name: 'Automobile Engineering', iconName: 'Car' },
  { code: 'CE', name: 'Civil Engineering', iconName: 'Building2' },
  { code: 'ME', name: 'Mechanical Engineering', iconName: 'Cog' },
  { code: 'EE', name: 'Electrical Engineering', iconName: 'Zap' },
  { code: 'ET', name: 'Electronics & Telecommunication Engineering', iconName: 'Radio' },
];

export const SEMS = [1, 2, 3, 4, 5, 6];

export const OFFICIAL_MSBTE_LINKS = [
  {
    title: 'MSBTE Official Portal',
    url: 'https://msbte.ac.in',
    desc: 'Official board circulars, academic calendar, exam forms, timetables, and notices.',
    tag: 'Official Portal',
  },
  {
    title: 'MSBTE Official Results',
    url: 'https://result.msbte.ac.in',
    desc: 'Check Summer and Winter MSBTE diploma examination results via Enrollment or Seat Number.',
    tag: 'Official Results',
  },
];

export const bOf = (code) =>
  BRANCHES.find(b => b.code === code) ||
  MBRANCHES.find(b => b.code === code) ||
  { code, name: code, color: '#142B4A', bg: '#EFF6FF', dark: '#0D1E36', iconName: 'FileText' };

export const embedUrl = (url) => {
  if (!url) return '';
  const m = url.match(/\/d\/([a-zA-Z0-9_-]{10,})/) || url.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (m) return `https://drive.google.com/file/d/${m[1]}/preview`;
  return `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`;
};

export const dlUrlFn = (url) => {
  if (!url) return '';
  const m = url.match(/\/d\/([a-zA-Z0-9_-]{10,})/) || url.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (m) return `https://drive.google.com/uc?export=download&id=${m[1]}`;
  return url;
};

export const schemeColor = (sc) => ({
  K: ['#142B4A', '#2563EB', '#DBEAFE', '#93C5FD', '#EFF6FF'],
  I: ['#065F46', '#059669', '#D1FAE5', '#6EE7B7', '#ECFDF5'],
  J: ['#92400E', '#D97706', '#FEF3C7', '#FCD34D', '#FFFBEB'],
  G: ['#1E3A8A', '#0891B2', '#CFFAFE', '#67E8F9', '#ECFEFF'],
}[sc] || ['#142B4A', '#2563EB', '#DBEAFE', '#93C5FD', '#EFF6FF']);

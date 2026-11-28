/** Ability cards. `used` lists project ids from projects.ts. No proficiency scores on purpose. */
export type Skill = { name: string; used?: string[] };
export const skills: { group: string; color: string; items: Skill[] }[] = [
  { group: 'Programming', color: '#315BCE', items: [
    { name: 'Python', used: ['uncertaface', 'graphtango', 'panic-engine', 'sentinel', 'trademind', 'niriksh', 'syncsound'] },
    { name: 'Java' }, { name: 'C' }, { name: 'SQL', used: ['panic-engine'] },
  ] },
  { group: 'AI and Data', color: '#A88AE8', items: [
    { name: 'Machine Learning', used: ['uncertaface', 'sentinel', 'trademind', 'reflex'] },
    { name: 'Data Analysis', used: ['trademind', 'panic-engine'] },
    { name: 'Pandas', used: ['trademind'] }, { name: 'NumPy', used: ['trademind'] }, { name: 'Matplotlib' },
  ] },
  { group: 'Engineering', color: '#FFD45C', items: [
    { name: 'Git / GitHub', used: ['uncertaface', 'graphtango', 'panic-engine', 'sentinel', 'niriksh', 'trademind', 'syncsound'] },
    { name: 'Streamlit', used: ['sentinel', 'panic-engine', 'niriksh'] },
    { name: 'Software Development' }, { name: 'Graph Databases' },
    { name: 'OOP and DSA' }, { name: 'Linux / WSL' }, { name: 'MATLAB' }, { name: 'VS Code' },
  ] },
  { group: 'Security and Networks', color: '#F04444', items: [
    { name: 'Network Analysis', used: ['sentinel'] }, { name: 'Wireshark', used: ['sentinel'] },
    { name: 'Intrusion Detection', used: ['sentinel'] },
    { name: 'Anomaly Detection', used: ['sentinel', 'reflex'] }, { name: 'Cisco Packet Tracer' },
  ] },
];

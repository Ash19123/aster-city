export type LocationId = 'about' | 'research' | 'workshop' | 'underground' | 'skills' | 'achievements' | 'future' | 'contact';
export type Location = { id: LocationId; name: string; title: string; short: string; color: string; sfx: string; pad: [number, number, number] };

/** `pad` is where the hero stands (feet), in world units. The route runs towards -z. */
export const locations: Location[] = [
  { id: 'about', name: 'Central Rooftop', title: 'About me', short: 'About', color: '#F04444', sfx: 'HEY!', pad: [0, 22, 0] },
  { id: 'research', name: 'Research Tower', title: 'Research and publications', short: 'Research', color: '#A88AE8', sfx: 'AHA!', pad: [26, 28, -100] },
  { id: 'workshop', name: "Inventor's Workshop", title: 'Engineering projects', short: 'Projects', color: '#FFD45C', sfx: 'CLANK!', pad: [-24, 18, -200] },
  { id: 'underground', name: 'Underground Network', title: 'Cybersecurity', short: 'Security', color: '#315BCE', sfx: 'BZZT!', pad: [18, -11, -300] },
  { id: 'skills', name: 'Skill Arsenal', title: 'Technical skills', short: 'Skills', color: '#A88AE8', sfx: 'SHING!', pad: [-22, 16, -400] },
  { id: 'achievements', name: 'Achievement Hall', title: 'Recognition', short: 'Awards', color: '#FFD45C', sfx: 'TA-DA!', pad: [24, 20, -500] },
  { id: 'future', name: 'Multiverse Portal', title: 'The story is still being written', short: 'Future', color: '#A88AE8', sfx: 'VWOOM!', pad: [-8, 26, -600] },
  { id: 'contact', name: 'Contact Rooftop', title: "Got an interesting idea? Let's build something.", short: 'Contact', color: '#F04444', sfx: 'PING!', pad: [8, 20, -700] },
];

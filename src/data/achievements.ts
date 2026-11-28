import { PLACEHOLDER as P } from './profile';

/** Only verified items. Participation is labelled as participation, never as a win. */
export const achievements = [
  { id: 'chakravyuha', icon: '🏆', title: '1st Place, Chakravyuha Hackathon', kind: 'Hackathon win (solo)', date: 'Dec 2025', context: 'Solo winner at Amrita Vishwa Vidyapeetham.' },
  { id: 'academic', icon: '🎓', title: 'Top performer, AI Engineering cohort', kind: 'Academic excellence', date: 'Semester 1', context: 'Recognised as a top performer in the first semester.' },
  { id: 'pffr', icon: '📝', title: 'Sole-authored research paper', kind: 'Research, in progress', date: 'Ongoing', context: 'AI-assisted forensic science, as an undergraduate. In progress, not yet published.' },
  { id: 'lead', icon: '🧭', title: 'Team Lead: SIH and HackXAmrita 2.0', kind: 'Hackathon participation and leadership', date: `${P}: dates`, context: 'Led a 6-member team through a 36-hour national hackathon.' },
  { id: 'papers', icon: '📄', title: 'Paper acceptances and conferences', kind: 'Placeholder', date: P, context: `${P}: add only confirmed acceptances or attendance.` },
  { id: 'certs', icon: '🎖️', title: 'Certifications', kind: 'Placeholder', date: P, context: `${P}: certificates with issuer and date.` },
];

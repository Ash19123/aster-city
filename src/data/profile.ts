/** Edit this file to change personal details. Source: your resume and brief. */
export const PLACEHOLDER = '[Add this]';
/** False for empty or unfinished text, which the site hides. */
export const ready = (text: string) => text !== '' && !text.includes(PLACEHOLDER);
const P = PLACEHOLDER;

export const profile = {
  name: 'Aasritha Lakshmi Dakshinyam',
  firstName: 'Aasritha',
  location: 'Amaravati, India',
  email: 'aasritha.dakshinyam@gmail.com',
  linkedin: 'https://www.linkedin.com/in/aasritha-lakshmi-dakshinyam-10448038b/',
  github: 'https://github.com/Ash19123',
  /** Put a PDF in public/ and write its file name here to show the Resume button. */
  resume: '',
  degree: 'B.Tech Computer Science and Engineering (Artificial Intelligence)',
  university: 'Amrita Vishwa Vidyapeetham, Amaravati',
  headline: 'The Amazing World of Aasritha',
  tagline: 'Building things, breaking things, discovering things. Just another day in my universe.',
  motto: 'Every city has a hero. Every mind has a universe. Welcome to mine.',
  about: [
    "I'm a computer science student fascinated by the things that happen when curiosity meets engineering.",
    'I enjoy building, researching, experimenting, breaking problems into smaller pieces, and occasionally making things far more complicated than they need to be.',
    'My interests span artificial intelligence, software engineering, research, and cybersecurity.',
    "I'm still figuring things out, building things along the way, and enjoying the process.",
  ],
  interests: ['Artificial intelligence', 'Software engineering', 'Research', 'Cybersecurity'],
  education: [
    { school: 'Amrita Vishwa Vidyapeetham, Amaravati', detail: 'B.Tech CSE (Artificial Intelligence), 2nd year', when: 'Aug 2025 to present' },
    { school: 'International Indian School, Riyadh', detail: 'Senior Secondary (Class XII), 93.1%', when: '2023 to 2025' },
    { school: 'Sriram School of CBSE, Hyderabad', detail: 'Secondary (Class X), 90.2%', when: '' },
  ],
  coursework: ['Data Structures & Algorithms', 'OOP in Java', 'Problem Solving & C', 'Elements of Computing Systems', 'Computer Networks', 'Database Systems', 'Machine Learning', 'Linear Algebra & Calculus'],
  leadership: [
    { role: 'Team Lead, Smart India Hackathon & HackXAmrita 2.0', detail: 'Led a 6-member cross-functional team through a 36-hour national hackathon: architecture decisions, task allocation and prototype delivery.' },
    { role: 'PR & Outreach Coordinator, Robotics Club, Amrita', detail: 'Coordinated cross-departmental technical demonstrations and robotics workshops.' },
  ],
  security: {
    interests: ['Network traffic analysis', 'Intrusion and anomaly detection', 'IoT security experiments on my own hardware'],
    learning: ['Computer Networks coursework', 'Wireshark / tshark', 'Cisco Packet Tracer', 'Linux / WSL'],
    assessments: `${P}: only add authorised, publicly shareable security assessment work.`,
  },
  future: {
    'Current learning goals': [
      'Deepening my computer science fundamentals while exploring Python, machine learning, data science and cybersecurity.',
      'Working on research-driven projects, experimenting with new technologies and learning to build practical AI-powered systems.',
      'I learn best by building things, breaking them and figuring out how they work.',
    ],
    'Research directions': ['Uncertainty-aware 3D facial reconstruction', 'AI-assisted forensic science'],
    'Engineering interests': ['Applied machine learning', 'Retrieval systems', 'Network security'],
    'Career ambitions': [
      'Grow into an engineer who works where artificial intelligence, software engineering and cybersecurity meet.',
      'Work on challenging, meaningful problems in a strong technology or research environment, building systems that are not just innovative but genuinely useful.',
      'Contribute to impactful research, work with talented people across the world and eventually create something of my own.',
      'Keep pushing beyond what I know and become someone who turns ambitious ideas into working solutions.',
    ],
    'Internship interests': [
      'Roles in AI/ML engineering, Python development, software engineering, AI research and cybersecurity.',
      'Real-world problems, actual products or research, and learning from experienced engineers, at startups, established technology companies or research teams.',
      'Based in India. Remote or hybrid preferred; open to relocating for the right opportunity, including internationally.',
      'Available to start immediately, with flexible duration depending on the role.',
      'Paid internships preferred, though open to exceptional opportunities with meaningful technical experience and mentorship.',
    ],
    'Areas to explore': [
      'Advanced AI systems, generative AI, AI agents and large language models beyond conventional applications.',
      'Deeper cybersecurity: ethical hacking, application security, vulnerability research and securing intelligent systems.',
      'Distributed systems, cloud infrastructure and building scalable software.',
      'How these fields intersect, in projects that combine research, experimentation and practical engineering.',
    ],
  },
};

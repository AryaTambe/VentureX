export const BRANDS = [
  {
    id: 'kirti-ecell',
    name: 'Kirti E-Cell',
    shortName: 'E-Cell Kirti College',
    role: 'Entrepreneurship & Leadership',
    description:
      'Empowering student founders, bold builders, and next-gen leaders across Kirti College to turn campus sparks into real ventures.',
  },
  {
    id: 'kiic',
    name: 'KIIC',
    shortName: 'Kirti Innovation & Incubation Cell',
    role: 'Innovation & Venture Incubation',
    description:
      'Nurturing deep tech, grassroots prototypes, and scalable startups through mentorship, lab support, and angel investor access.',
  },
]

export const EVENTS = [
  {
    id: 'venture-tournament',
    number: '01',
    title: 'THE VENTURE TOURNAMENT',
    tagline: '3 LEVELS TO THE GRAND FINALS',
    category: 'Tournament',
    iconType: 'circuit-brain',
    format: 'Solo or team (by level)',
    duration: 'Three progressive levels',
    stakes: 'Advance through all three levels to the grand finals',
    description:
      'A three-level competition that takes participants from a brain battle to a founder face-off and, for finalists, the Startup Mic.',
    levels: [
      {
        number: 'LEVEL 01',
        title: 'BRAIN BATTLE',
        tagline: 'OUTSMART. OUTPLAY. WIN.',
        description: 'Compete in live logic and brainpower challenges.',
      },
      {
        number: 'LEVEL 02',
        title: 'THE FOUNDER FACE-OFF',
        tagline: 'THINK LIKE A FOUNDER. PITCH LIKE A PRO.',
        description: 'Turn a surprise business challenge into a startup pitch.',
      },
      {
        number: 'LEVEL 03 • FINAL ROUND',
        title: 'THE STARTUP MIC',
        tagline: 'PITCH. INSPIRE. GROW.',
        description: 'Finalists pitch their ventures in the grand final.',
      },
    ],
    rules: [
      'The tournament has three progressive levels: Brain Battle, The Founder Face-Off, and The Startup Mic.',
      'Participants advance through the levels toward the grand finals.',
      'Startup Mic finalists may submit their pitch deck and venture details below.',
    ],
    extraFields: [
      {
        name: 'brainsStrength',
        level: 'LEVEL 01 • BRAIN BATTLE',
        label: 'Strongest IQ & Logic Area',
        type: 'select',
        options: [
          'Pattern & Numerical Reasoning',
          'Lateral & Critical Thinking',
          'Visual & Spatial Puzzles',
          'All-Round Brainpower',
        ],
        required: false,
      },
      {
        name: 'brainsEdge',
        level: 'LEVEL 01 • BRAIN BATTLE',
        label: 'Your Mental Edge (Optional)',
        placeholder: 'e.g., Chess tactics, mental math, speed puzzles...',
        type: 'text',
        required: false,
      },
      {
        name: 'talentTeamStrength',
        level: 'LEVEL 02 • THE FOUNDER FACE-OFF',
        label: 'Primary Team Focus',
        type: 'select',
        options: [
          'Product & Business Strategy',
          'Tech & Innovation',
          'Marketing & Growth',
          'Balanced Multidisciplinary Team',
        ],
        required: false,
      },
      {
        name: 'talentTeamBrief',
        level: 'LEVEL 02 • THE FOUNDER FACE-OFF',
        label: 'Team Members / Ideation Edge (Optional)',
        placeholder: 'List teammates or your team’s strengths...',
        type: 'textarea',
        required: false,
      },
      {
        name: 'startupName',
        level: 'LEVEL 03 • THE STARTUP MIC',
        label: 'Startup / Venture Name',
        placeholder: 'e.g., NovaGrid Labs',
        type: 'text',
        required: false,
      },
      {
        name: 'startupStage',
        level: 'LEVEL 03 • THE STARTUP MIC',
        label: 'Current Startup Stage',
        type: 'select',
        options: ['Idea / Concept', 'Working Prototype', 'MVP with Early Users', 'Generating Revenue'],
        required: false,
      },
      {
        name: 'startupAsk',
        level: 'LEVEL 03 • THE STARTUP MIC',
        label: 'Funding Ask (Max ₹10 Lakhs)',
        placeholder: 'e.g., ₹5 Lakhs for 8% equity / Grant + Mentorship',
        type: 'text',
        required: false,
      },
      {
        name: 'startupDeckLink',
        level: 'LEVEL 03 • THE STARTUP MIC',
        label: 'Pitch Deck Link (Optional)',
        placeholder: 'https://...',
        type: 'url',
        required: false,
      },
      {
        name: 'startupDeckFile',
        level: 'LEVEL 03 • THE STARTUP MIC',
        label: 'Pitch Deck File (Optional)',
        type: 'file',
        accept: '.ppt,.pptx,.pdf',
        required: false,
      },
    ],
  },
  {
    id: 'kirti-got-latent',
    number: '02',
    title: 'KIRTI GOT LATENT',
    tagline: 'SPEAK. IMPRESS. ENTERTAIN.',
    category: 'Special Event',
    iconType: 'latent-mic',
    format: 'Solo performance',
    duration: '3-minute stage act + score reveal',
    stakes: 'Exact-match jackpot (split on multiple winners)',
    highlightBadge: '1–10 MATCH RULE',
    description:
      'Showcase any talent you possess—comedy, music, beatboxing, magic, poetry, mimicry, or chaos! Lock in your own self-rating out of 10 before performing. If your prediction matches the judges’ score, you win.',
    rules: [
      'Any stage talent is welcome—no tech requirement.',
      'Before or right as you step up, rate your own performance from 1 to 10.',
      'If your self-score exactly matches the judges’ score, you enter the Winners Circle.',
      'If more than one participant matches their score, the prize pool is split equally.',
    ],
    extraFields: [
      {
        name: 'latentTalentType',
        label: 'Your Stage Talent / Act',
        placeholder: 'e.g., Stand-up Comedy, Rap, Beatboxing, Guitar, Magic, Storytelling',
        type: 'text',
        required: true,
      },
      {
        name: 'latentSelfScore',
        label: 'Lock Your Self-Rating Prediction (1 to 10)',
        type: 'latent-slider',
        required: true,
      },
    ],
  },
]

export const CONTACT_INFO = {
  coordinator: 'Rudresh Sahu',
  phone: '+91 88502 32130',
  phoneHref: 'tel:+918850232130',
  whatsappHref: 'https://wa.me/918850232130',
  mottoTop: 'PLAY • COMPETE • INNOVATE',
  mottoBottom: 'DREAM • BUILD • LEAD',
}

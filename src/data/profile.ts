// Every fact here traces to the career evidence file (career) or the content inventory.
// No client names, no phone number.
export const profile = {
  name: 'Harsh Soni',
  role: 'Forward Deployed Engineer',
  location: 'Bengaluru',
  statement: 'I build enterprise AI that says when it doesn’t know.',
  statementKey: 'says when it doesn’t know', // set in the display face's italic on the home page
  question: 'When does a model invent instead of saying it can’t tell, and can a cheap check outside the model catch it first?',
  description: 'Forward Deployed Engineer, Bengaluru. I build enterprise AI that says when it doesn’t know.',
  email: 'harshsoni.hsw@gmail.com',
  github: 'https://github.com/Harshsoni-anlt',
  linkedin: 'https://www.linkedin.com/in/harsh--soni/',
  resume: '/resume/',

  // The About page, and the summary on the résumé, profile.json and llms.txt.
  about: [
    'I’m a forward deployed engineer with 4+ years in data science and enterprise AI.',
    'I work with clients to turn business problems into AI solution architectures, and I take proofs of concept to production. I build AI agents, document processing, RAG and semantic search, and demand forecasting, on-prem and in the cloud.',
    'The work spans banking and financial services, manufacturing, automotive, supply chain, crop protection and government.',
    'At UPL I was a data scientist and technical lead on demand forecasting: 23,000 to 24,000 SKUs across 9 regions, with forecast accuracy up 30 to 35%. That project made me a winner at the UPL OpenAg Awards.',
    'I also build small AI systems in public and measure where each one breaks.',
  ],

  // The card on the home page's first screen: one sample note turned into a record. The note, its values and the
  // times are FieldNote's README sample. `at` is where in the note a value was heard, in seconds; a row without
  // one was never said, so it stays blank.
  card: {
    label: 'Field note',
    note: '“Aisle four, bay seven. Damaged pallet, three cartons crushed on the bottom layer. Medium severity, needs replacing before the Monday shift. Reference WH4921.”',
    length: 19.3,
    rows: [
      { field: 'Location', value: 'aisle four, bay seven', at: [1.1, 2.6] },
      { field: 'What is wrong', value: 'damaged pallet', at: [2.7, 4.1] },
      { field: 'Severity', value: 'medium', at: [11.7, 12.0] },
      { field: 'Reference', value: 'WH4921', at: [17.5, 18.7] },
      { field: 'Reported by' },
    ],
    missing: 'Not heard',
    foot: 'Sample note. One field was never said.',
  },

  experience: [
    {
      id: 'kyndryl',
      when: '2026 — now',
      org: 'Kyndryl',
      title: 'Lead II, Forward Deployed Engineer',
      place: 'Bengaluru (hybrid) · Jan 2026 – present',
      line: 'I partner with clients to turn business problems into AI solution architectures, take on RFQs, proposals and consulting, and take proofs of concept to production across LLMs, agentic AI, RAG, document intelligence and MLOps.',
      short: 'Client problems into AI solution architectures; RFQs, proposals and consulting; proofs of concept to production.',
    },
    {
      id: 'upl',
      when: '2022 — 2026',
      org: 'UPL',
      title: 'Data Scientist, Digital & Analytics CoE',
      place: 'Bengaluru and Mumbai · Jan 2022 – Jan 2026',
      line: 'Technical lead; I mentored a team of three data scientists and interns.',
    },
    {
      id: 'hpcl',
      when: '2021',
      org: 'Hindustan Petroleum Corporation Limited (HPCL)',
      title: 'Data Science Intern',
      place: 'Mumbai · Jun – Aug 2021',
      line: 'A vector-space NLP model with semantic search in R, 88% accuracy, and a Shiny dashboard HR managers used to explore survey themes and form teams. I later extended it into my TISS dissertation.',
      short: 'NLP with semantic search in R (88% accuracy) and a Shiny dashboard for HR survey themes; extended into my TISS dissertation.',
    },
    {
      id: 'hcl',
      when: '2020 — 21',
      org: 'HCL Foundation',
      title: 'Data Analytics Intern',
      place: 'Dec 2020 – Feb 2021',
      line: 'COVID-19’s social, economic and psychological impact on beneficiaries of the Uday programme: respondent profiling, an interactive dashboard and recommendations.',
      short: 'COVID-19’s impact on Uday programme beneficiaries: profiling, a dashboard, recommendations.',
    },
  ],

  awards: [
    {
      when: '2024 — 25',
      title: 'UPL OpenAg Awards · Winner',
      line: 'The “Win win win” award in the Living the Values Awards, with a Certificate of Excellence signed by UPL’s Chairman & Group CEO, for my AI demand-forecasting project.',
      image: { src: '/images/upl-openag-award-2025.jpg', w: 899, h: 1200, focus: '50% 66%', alt: 'UPL OpenAg Awards 2024–2025 trophy reading “Harsh Soni, Winner” beside a UPL Certificate of Excellence' },
    },
    {
      when: '2025',
      title: 'Databricks GenAI Innovation Award',
      line: 'Part of the UPL team recognised with it.',
    },
    {
      when: 'May 2026',
      title: 'ETCIO Annual Conclave 2026',
      line: 'At the Kyndryl booth, 21–24 May, Grand Hyatt Goa.',
      image: { src: '/images/etcio-conclave-2026-640.jpg', full: '/images/etcio-conclave-2026.jpg', w: 640, h: 640, alt: 'Kyndryl and ETCIO card: Meet me at Kyndryl Booth, Harsh Soni, Forward Deployed Engineer, ETCIO Annual Conclave 2026, Goa' },
    },
  ],

  certifications: [
    { when: 'Aug 2026', title: 'Forward Deployed Engineer – Foundation', org: 'Kyndryl' },
    { title: 'TensorFlow Developer Specialization', org: 'DeepLearning.AI' },
    { when: 'Nov 2020', title: 'RS & GIS Applications', org: 'ISRO – Indian Institute of Remote Sensing' },
  ],

  education: [
    {
      when: '2020 — 22',
      title: 'Master of Analytics, Financial Econometrics',
      org: 'Tata Institute of Social Sciences (TISS), Mumbai',
      line: 'Dissertation: an NLP-based HR survey analytics system, extended from my HPCL internship.',
    },
    {
      when: '2017 — 20',
      title: 'B.Com (Hons.), Economic Administration & Financial Management',
      org: 'University of Kota',
    },
  ],

  // "running" removed: unconfirmed (the content inventory §5 item 5).
  footer: 'Harsh Soni, Bengaluru. Off the clock: road trips from Kerala to Braj.',
} as const

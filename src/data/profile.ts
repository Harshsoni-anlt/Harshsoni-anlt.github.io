// Every fact here traces to the career evidence file (career) or the content inventory.
// No client names, no phone number.
export const profile = {
  name: 'Harsh Soni',
  role: 'Forward Deployed Engineer',
  location: 'Bengaluru',
  statement: 'I build enterprise AI that says when it doesn’t know.',
  // The same sentence as the home page sets it on a wide screen: three lines, broken by hand. *…* marks the key
  // phrase, which a look may set apart (most do not).
  statementLines: ['I build enterprise AI', 'that *says when*', '*it doesn’t know.*'], // set in the display face's italic on the home page
  question: 'When does a model invent instead of saying it can’t tell, and can a cheap check outside the model catch it first?',
  description: 'Forward Deployed Engineer, Bengaluru. I build enterprise AI that says when it doesn’t know.',
  // The close on every page: one invitation above the email.
  invite: 'If you’ve measured this on real data, I’d like to compare notes.',
  email: 'harshsoni.hsw@gmail.com',
  github: 'https://github.com/Harshsoni-anlt',
  linkedin: 'https://www.linkedin.com/in/harsh--soni/',
  resume: '/resume/',

  // The About page, and the summary on the résumé, profile.json and llms.txt.
  about: [
    'I’m a forward deployed engineer with 5+ years in data science and enterprise AI.',
    'I work with clients to turn business problems into AI solution architectures, and I take proofs of concept to production. I build AI agents, document processing, RAG and semantic search, and demand forecasting, on-prem and in the cloud.',
    'The work spans banking and financial services, manufacturing, automotive, supply chain, crop protection and government.',
    'At UPL I was a data scientist and technical lead on demand forecasting: 23,000 to 24,000 SKUs across 9 regions, with forecast accuracy up 30 to 35%. That project made me a winner at the UPL OpenAg Awards.',
    'I also build small AI systems in public and measure where each one breaks.',
  ],

  // What he works on, for search engines (src/lib/seo.ts): the statement's enterprise AI and the About page's second paragraph.
  knowsAbout: ['Enterprise AI', 'AI agents', 'Document processing', 'Retrieval-augmented generation', 'Semantic search', 'Demand forecasting'],

  // The words on the home page's record card. Its note and rows are src/data/hero-note.json, one real run's output.
  card: {
    label: 'Field note',
    heard: 'Heard',
    missing: 'Not heard',
    foot: 'Real output from one sample note, in a synthetic voice. One field was never said.',
  },
  // The research question in one line, for the home page.
  questionShort: 'When does a model invent instead of saying it can’t tell?',

  experience: [
    {
      id: 'kyndryl',
      when: '2026 — now',
      org: 'Kyndryl',
      title: 'Lead II, Forward Deployed Engineer',
      place: 'Bengaluru (hybrid), Jan 2026 – present',
      line: 'I partner with clients to turn business problems into AI solution architectures, take on RFQs, proposals and consulting, and take proofs of concept to production across LLMs, agentic AI, RAG, document intelligence and MLOps.',
      short: 'Client problems into AI solution architectures; RFQs, proposals and consulting; proofs of concept to production.',
    },
    {
      id: 'upl',
      when: '2022 — 2026',
      org: 'UPL',
      title: 'Data Scientist, Digital & Analytics CoE',
      place: 'Bengaluru and Mumbai, Jan 2022 – Jan 2026',
      line: 'Technical lead; I mentored a team of three data scientists and interns.',
    },
    {
      id: 'hpcl',
      when: '2021',
      org: 'Hindustan Petroleum Corporation Limited (HPCL)',
      title: 'Data Science Intern',
      place: 'Mumbai, Jun – Aug 2021',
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
      title: 'UPL OpenAg Awards, Winner',
      caption: 'UPL OpenAg Award 2024-2025. Winner.', // beside the photo
      line: 'The “Win win win” award in the Living the Values Awards, with a Certificate of Excellence signed by UPL’s Chairman & Group CEO, for my AI demand-forecasting project.',
      image: { src: '/images/upl-openag-award-2025.jpg', w: 899, h: 1200, focus: '50% 67%', alt: 'UPL OpenAg Awards 2024–2025 trophy reading “Harsh Soni, Winner” beside a UPL Certificate of Excellence' },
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

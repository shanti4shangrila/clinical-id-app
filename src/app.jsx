import React, { useState, useEffect } from 'react';
import { 
  Activity, BookOpen, Calculator, Stethoscope, Shield, 
  Search, AlertTriangle, Clock, Zap, AlertCircle, 
  TrendingUp, Menu, X, Home, Pill, ArrowLeft, 
  Thermometer, Skull, Bug, Eye, Droplet, Brain,
  Table, FileText, Percent, ActivitySquare
} from 'lucide-react';

// ==========================================
// EXPANDED CLINICAL DATABASE (ACUTE CARE FOCUSED)
// ==========================================
const INFECTIONS_DB = {
  // --- RESPIRATORY ---
  'resp_cap': {
    id: 'resp_cap',
    name: 'Community-Acquired Pneumonia (CAP)',
    category: 'Respiratory',
    severity: 'Moderate',
    organisms: [{ name: 'S. pneumoniae', prevalence: 'High' }, { name: 'H. influenzae', prevalence: 'Med' }, { name: 'Atypicals', prevalence: 'Med' }],
    presentation: ['Productive cough', 'Fever/chills', 'Dyspnea', 'Pleuritic chest pain'],
    treatments: [
      { 
        scenario: 'Outpatient (Healthy)', 
        rx: 'Amoxicillin 1g PO TID', 
        duration: '5-7 days',
        renal_adjust: 'No adjustment usually needed'
      },
      { 
        scenario: 'Outpatient (Comorbidities)', 
        rx: 'Amox/Clav 875mg BID + Azithromycin', 
        duration: '5-7 days',
        renal_adjust: 'CrCl < 30: Use 250-500mg component'
      },
      { 
        scenario: 'Inpatient (Non-Severe)', 
        rx: 'Ceftriaxone 1g IV daily + Azithromycin 500mg IV/PO daily', 
        duration: '5-7 days',
        renal_adjust: 'No adjustment for Ceftriaxone'
      }
    ],
    pearls: [{ title: 'Procalcitonin', content: 'Use to guide de-escalation, not initiation.' }]
  },
  'resp_hcap': {
    id: 'resp_hcap',
    name: 'HAP / VAP',
    category: 'Respiratory',
    severity: 'Severe',
    organisms: [{ name: 'Pseudomonas', prevalence: 'High' }, { name: 'MRSA', prevalence: 'High' }],
    presentation: ['New infiltrate >48h after admission', 'Hypoxia', 'Purulent sputum'],
    treatments: [
      { 
        scenario: 'Broad Spectrum Empiric', 
        rx: 'Cefepime 2g IV Q8H + Vancomycin', 
        duration: '7 days',
        renal_adjust: 'CrCl 30-60: 2g Q12H. CrCl <30: 2g Q24H'
      }
    ],
    pearls: [{ title: 'Double Coverage?', content: 'Only for high-risk Pseudomonas (structural lung dz, septic shock).' }]
  },
  'resp_aspiration': {
    id: 'resp_aspiration',
    name: 'Aspiration Pneumonia',
    category: 'Respiratory',
    severity: 'Moderate',
    organisms: [{ name: 'Oral anaerobes', prevalence: 'High' }, { name: 'Streptococci', prevalence: 'High' }],
    presentation: ['Witnessed aspiration', 'Foul sputum', 'RLL infiltrate'],
    treatments: [
      { 
        scenario: 'Standard', 
        rx: 'Ampicillin-Sulbactam 3g IV Q6H', 
        duration: '7 days',
        renal_adjust: 'Adjust frequency for renal function'
      }
    ],
    pearls: [{ title: 'Coverage', content: 'Metronidazole not routinely needed if using Unasyn/Augmentin.' }]
  },
  'resp_copd': {
    id: 'resp_copd',
    name: 'COPD Exacerbation',
    category: 'Respiratory',
    severity: 'Moderate',
    organisms: [{ name: 'H. flu', prevalence: 'High' }, { name: 'M. cat', prevalence: 'Med' }, { name: 'S. pneumo', prevalence: 'Med' }],
    presentation: ['Increased sputum', 'Purulence', 'Dyspnea'],
    treatments: [
      { 
        scenario: 'Standard', 
        rx: 'Azithromycin 500mg daily OR Doxycycline 100mg BID', 
        duration: '3-5 days',
        renal_adjust: 'None'
      }
    ],
    pearls: [{ title: 'Steroids', content: 'Prednisone 40mg x 5 days typically indicated.' }]
  },

  // --- ABDOMINAL ---
  'abd_diverticulitis': {
    id: 'abd_diverticulitis',
    name: 'Acute Diverticulitis',
    category: 'Abdominal',
    severity: 'Mild-Moderate',
    organisms: [{ name: 'E. coli', prevalence: 'High' }, { name: 'Bacteroides', prevalence: 'High' }],
    presentation: ['LLQ Pain', 'Fever', 'Leukocytosis', 'Change in bowel habits'],
    treatments: [
      { 
        scenario: 'Uncomplicated (Outpatient)', 
        rx: 'Amox/Clav 875mg PO BID', 
        duration: '4-7 days',
        renal_adjust: 'CrCl < 30: Adjust dose'
      },
      { 
        scenario: 'Complicated (Inpatient)', 
        rx: 'Ceftriaxone 1g IV daily + Metronidazole 500mg IV Q8H', 
        duration: '4-7 days (once source controlled)',
        renal_adjust: 'No major adjustment'
      }
    ],
    pearls: [{ title: 'Antibiotics?', content: 'Select uncomplicated cases may be observed without ABX.' }]
  },
  'abd_cholecystitis': {
    id: 'abd_cholecystitis',
    name: 'Acute Cholecystitis',
    category: 'Abdominal',
    severity: 'Moderate',
    organisms: [{ name: 'Enterobacteriaceae', prevalence: 'High' }, { name: 'Enterococcus', prevalence: 'Low' }],
    presentation: ['RUQ Pain', 'Murphy Sign', 'Fever', 'Nausea'],
    treatments: [
      { 
        scenario: 'Standard Therapy', 
        rx: 'Ceftriaxone 1g IV daily + Metronidazole 500mg IV Q8H', 
        duration: 'Discontinue within 24h of cholecystectomy',
        renal_adjust: 'None'
      }
    ],
    pearls: [{ title: 'Source Control', content: 'Cholecystectomy is definitive treatment.' }]
  },
  'abd_sbp': {
    id: 'abd_sbp',
    name: 'Spontaneous Bacterial Peritonitis',
    category: 'Abdominal',
    severity: 'Severe',
    organisms: [{ name: 'E. coli', prevalence: 'High' }, { name: 'Klebsiella', prevalence: 'Med' }],
    presentation: ['Cirrhosis', 'Ascites', 'Abd pain', 'Fever', 'PMN > 250'],
    treatments: [
      { 
        scenario: 'Empiric', 
        rx: 'Ceftriaxone 2g IV daily', 
        duration: '5 days',
        renal_adjust: 'None'
      }
    ],
    pearls: [{ title: 'Albumin', content: 'Give 1.5g/kg day 1 and 1g/kg day 3 if Cr > 1 or bili > 4.' }]
  },
  'abd_cdiff': {
    id: 'abd_cdiff',
    name: 'C. difficile Colitis',
    category: 'Abdominal',
    severity: 'Moderate',
    organisms: [{ name: 'C. difficile', prevalence: 'N/A' }],
    presentation: ['Watery diarrhea', 'Recent Abx', 'Leukocytosis'],
    treatments: [
      { 
        scenario: 'Non-Severe / Severe', 
        rx: 'Fidaxomicin 200mg BID x10d OR Vancomycin 125mg PO QID x10d', 
        duration: '10 days',
        renal_adjust: 'None (PO not absorbed)'
      },
      { 
        scenario: 'Fulminant', 
        rx: 'Vanc 500mg PO QID + Metronidazole 500mg IV Q8H', 
        duration: 'Until resolved',
        renal_adjust: 'None'
      }
    ],
    pearls: [{ title: 'Fulminant Criteria', content: 'Hypotension, ileus, or megacolon.' }]
  },

  // --- URINARY ---
  'uti_cys': {
    id: 'uti_cys',
    name: 'Uncomplicated Cystitis',
    category: 'Urinary',
    severity: 'Mild',
    organisms: [{ name: 'E. coli', prevalence: '80%' }],
    presentation: ['Dysuria', 'Frequency', 'Urgency'],
    treatments: [
      { 
        scenario: 'First Line', 
        rx: 'Nitrofurantoin 100mg PO BID', 
        duration: '5 days',
        renal_adjust: 'Contraindicated if CrCl < 30'
      },
      { 
        scenario: 'Alternative', 
        rx: 'Cephalexin 500mg PO QID', 
        duration: '5-7 days',
        renal_adjust: 'Extend interval if CrCl < 50'
      }
    ],
    pearls: [{ title: 'Asymptomatic?', content: 'Do NOT treat asymptomatic bacteriuria (except pregnancy/urologic procedure).' }]
  },
  'uti_pyelo': {
    id: 'uti_pyelo',
    name: 'Pyelonephritis',
    category: 'Urinary',
    severity: 'Moderate',
    organisms: [{ name: 'E. coli', prevalence: 'High' }, { name: 'Proteus', prevalence: 'Med' }],
    presentation: ['CVA Tenderness', 'Fever', 'Nausea/Vomiting'],
    treatments: [
      { 
        scenario: 'Inpatient', 
        rx: 'Ceftriaxone 1g IV daily', 
        duration: '7-14 days',
        renal_adjust: 'None'
      },
      { 
        scenario: 'Outpatient', 
        rx: 'Ciprofloxacin 500mg PO BID', 
        duration: '7 days',
        renal_adjust: 'CrCl 30-50: Q12H. CrCl <30: Q18-24H'
      }
    ],
    pearls: [{ title: 'Urology Consult', content: 'Required if obstruction/stone suspected.' }]
  },
  'uti_cauti': {
    id: 'uti_cauti',
    name: 'CA-UTI',
    category: 'Urinary',
    severity: 'Moderate',
    organisms: [{ name: 'E. coli', prevalence: 'High' }, { name: 'Pseudomonas', prevalence: 'Low' }, { name: 'Enterococcus', prevalence: 'Low' }],
    presentation: ['Indwelling catheter', 'Fever', 'CVA tenderness'],
    treatments: [
      { 
        scenario: 'Empiric', 
        rx: 'Cefepime 2g IV Q8H (if Pseudomonas risk) OR Ceftriaxone 1g', 
        duration: '7 days (10-14 if delayed response)',
        renal_adjust: 'Adjust Cefepime aggressively'
      }
    ],
    pearls: [{ title: 'Catheter', content: 'Remove or replace catheter prior to obtaining cultures.' }]
  },
  'uti_prostatitis': {
    id: 'uti_prostatitis',
    name: 'Acute Bacterial Prostatitis',
    category: 'Urinary',
    severity: 'Moderate',
    organisms: [{ name: 'E. coli', prevalence: 'High' }, { name: 'Proteus', prevalence: 'Med' }],
    presentation: ['Pelvic pain', 'Dysuria', 'Fever', 'Tender prostate'],
    treatments: [
      { 
        scenario: 'Standard', 
        rx: 'Ciprofloxacin 500mg PO BID OR Bactrim DS BID', 
        duration: '2-4 weeks',
        renal_adjust: 'Adjust for renal function'
      }
    ],
    pearls: [{ title: 'Exam', content: 'Gentle DRE only. Vigorous massage can cause bacteremia.' }]
  },

  // --- SKIN ---
  'ssti_cellulitis': {
    id: 'ssti_cellulitis',
    name: 'Non-Purulent Cellulitis',
    category: 'Skin',
    severity: 'Mild',
    organisms: [{ name: 'Beta-hemolytic Strep', prevalence: 'High' }],
    presentation: ['Erythema', 'Warmth', 'Unilateral'],
    treatments: [
      { 
        scenario: 'Standard', 
        rx: 'Cephalexin 500mg PO QID', 
        duration: '5 days',
        renal_adjust: 'Reduce freq to Q12H if CrCl < 30'
      }
    ],
    pearls: [{ title: 'Elevation', content: 'Critical for edema resolution.' }]
  },
  'ssti_abscess': {
    id: 'ssti_abscess',
    name: 'Cutaneous Abscess',
    category: 'Skin',
    severity: 'Mild-Moderate',
    organisms: [{ name: 'MRSA', prevalence: 'High' }],
    presentation: ['Fluctuant mass', 'Erythema', 'Drainage'],
    treatments: [
      { 
        scenario: 'Primary Therapy', 
        rx: 'Incision & Drainage (I&D)', 
        duration: 'N/A',
        renal_adjust: 'N/A'
      },
      { 
        scenario: 'Adjunct Abx (if needed)', 
        rx: 'Doxycycline 100mg BID OR Bactrim DS BID', 
        duration: '5-7 days',
        renal_adjust: 'Adjust Bactrim for renal'
      }
    ],
    pearls: [{ title: 'Antibiotics?', content: 'Only if severe, extensive cellulitis, or immunocompromised.' }]
  },
  'ssti_dfi': {
    id: 'ssti_dfi',
    name: 'Diabetic Foot Infection',
    category: 'Skin',
    severity: 'Moderate-Severe',
    organisms: [{ name: 'Polymicrobial', prevalence: 'High' }, { name: 'MRSA', prevalence: 'Med' }, { name: 'Anaerobes', prevalence: 'Med' }],
    presentation: ['Ulcer', 'Probe-to-bone', 'Malodor'],
    treatments: [
      { 
        scenario: 'Moderate (No MRSA risk)', 
        rx: 'Ampicillin-Sulbactam 3g IV Q6H', 
        duration: '1-2 weeks',
        renal_adjust: 'Adjust interval for renal function'
      },
      { 
        scenario: 'Severe/Sepsis', 
        rx: 'Vancomycin + Pip/Tazo 4.5g IV Q6H', 
        duration: 'Undefined',
        renal_adjust: 'Pip/Tazo: 2.25g if CrCl < 40'
      }
    ],
    pearls: [{ title: 'Imaging', content: 'MRI is gold standard for osteomyelitis.' }]
  },
  'ssti_necfasc': {
    id: 'ssti_necfasc',
    name: 'Necrotizing Fasciitis',
    category: 'Skin',
    severity: 'Critical',
    organisms: [{ name: 'GAS', prevalence: 'High' }, { name: 'Polymicrobial', prevalence: 'High' }],
    presentation: ['Pain out of proportion', 'Crepitus', 'Bullae', 'Rapid spread'],
    treatments: [
      { 
        scenario: 'Emergent', 
        rx: 'Vancomycin + Pip/Tazo + Clindamycin 900mg IV', 
        duration: 'Prolonged',
        renal_adjust: 'Adjust Vanc/Zosyn'
      }
    ],
    pearls: [{ title: 'SURGERY', content: 'Immediate surgical debridement is the primary treatment.' }]
  },
  'ssti_bites': {
    id: 'ssti_bites',
    name: 'Animal/Human Bites',
    category: 'Skin',
    severity: 'Moderate',
    organisms: [{ name: 'Pasteurella', prevalence: 'High (Animal)' }, { name: 'Eikenella', prevalence: 'High (Human)' }],
    presentation: ['Puncture wound', 'Crush injury', 'Rapid erythema'],
    treatments: [
      { 
        scenario: 'Prophylaxis/Treatment', 
        rx: 'Amox/Clav 875mg BID', 
        duration: '3-5d (prophylaxis) or 5-10d (infection)',
        renal_adjust: 'Adjust if CrCl < 30'
      }
    ],
    pearls: [{ title: 'Closure', content: 'Do not suture clinically infected wounds or puncture wounds.' }]
  },

  // --- CNS & SYSTEMIC ---
  'cns_meningitis': {
    id: 'cns_meningitis',
    name: 'Bacterial Meningitis',
    category: 'CNS',
    severity: 'Critical',
    organisms: [{ name: 'S. pneumo', prevalence: 'High' }, { name: 'N. meningitidis', prevalence: 'High' }],
    presentation: ['Nuchal rigidity', 'Fever', 'Altered Mental Status'],
    treatments: [
      { 
        scenario: 'Empiric (Age 2-50)', 
        rx: 'Vancomycin + Ceftriaxone 2g IV Q12H', 
        duration: '10-14 days',
        renal_adjust: 'Monitor Vanc trough'
      },
      { 
        scenario: 'Empiric (Age >50)', 
        rx: 'Vanc + Ceftriaxone + Ampicillin 2g Q4H', 
        duration: '10-14 days',
        renal_adjust: 'Ampicillin needs renal adjustment'
      }
    ],
    pearls: [{ title: 'Dexamethasone', content: 'Give WITH or BEFORE first antibiotic dose.' }]
  },
  'sys_sepsis': {
    id: 'sys_sepsis',
    name: 'Sepsis / Bacteremia',
    category: 'Systemic',
    severity: 'Critical',
    organisms: [{ name: 'Variable', prevalence: 'N/A' }],
    presentation: ['Hypotension', 'Lactate > 2', 'Tachycardia'],
    treatments: [
      { 
        scenario: 'Unknown Source', 
        rx: 'Vancomycin + Cefepime 2g IV Q8H', 
        duration: 'De-escalate rapidly',
        renal_adjust: 'Renal dosing essential for both'
      }
    ],
    pearls: [{ title: '3-Hour Bundle', content: 'Cultures, Lactate, Broad Spectrum Abx, 30cc/kg Fluid.' }]
  },
  'sys_neutropenic': {
    id: 'sys_neutropenic',
    name: 'Febrile Neutropenia',
    category: 'Systemic',
    severity: 'Critical',
    organisms: [{ name: 'Pseudomonas', prevalence: 'High Risk' }, { name: 'Gram Negatives', prevalence: 'High' }],
    presentation: ['ANC < 500', 'Fever > 38.3C', 'Chemotherapy history'],
    treatments: [
      { 
        scenario: 'Empiric', 
        rx: 'Cefepime 2g IV Q8H monotherapy', 
        duration: 'Until ANC recovery',
        renal_adjust: 'Strict renal adjustment required'
      }
    ],
    pearls: [{ title: 'Vancomycin?', content: 'Add only if HD instability, pneumonia, line infection, or SSTI.' }]
  },
  'cardio_ie': {
    id: 'cardio_ie',
    name: 'Infective Endocarditis',
    category: 'Systemic',
    severity: 'Critical',
    organisms: [{ name: 'S. aureus', prevalence: 'High' }, { name: 'Viridans Strep', prevalence: 'Med' }],
    presentation: ['New Murmur', 'Fever', 'Embolic phenomena'],
    treatments: [
      { 
        scenario: 'Empiric (Native Valve)', 
        rx: 'Vancomycin + Ceftriaxone', 
        duration: '4-6 weeks',
        renal_adjust: 'Pharmacy to dose Vanc'
      }
    ],
    pearls: [{ title: 'Blood Cultures', content: '3 sets drawn 15 mins apart BEFORE antibiotics.' }]
  }
};

// ==========================================
// ANTIBIOGRAM DATA (REPRESENTATIVE - OHIO ACADEMIC)
// ==========================================
const ANTIBIOGRAM_DATA = {
  gramNeg: [
    { bug: 'E. coli', amp: '45%', amoxClav: '75%', ceph: '90%', ctx: '88%', cefepime: '98%', zosyn: '95%', mero: '100%', cipro: '75%', nitro: '95%' },
    { bug: 'P. aeruginosa', amp: '0%', amoxClav: '0%', ceph: '0%', ctx: '0%', cefepime: '85%', zosyn: '90%', mero: '85%', cipro: '70%', nitro: '0%' },
    { bug: 'K. pneumoniae', amp: '0%', amoxClav: '85%', ceph: '90%', ctx: '92%', cefepime: '95%', zosyn: '90%', mero: '99%', cipro: '90%', nitro: '80%' },
    { bug: 'Proteus spp.', amp: '70%', amoxClav: '95%', ceph: '92%', ctx: '98%', cefepime: '100%', zosyn: '100%', mero: '100%', cipro: '85%', nitro: '0%' },
    { bug: 'Enterobacter', amp: '0%', amoxClav: '0%', ceph: '0%', ctx: '75%', cefepime: '95%', zosyn: '80%', mero: '100%', cipro: '90%', nitro: '40%' }
  ],
  gramPos: [
    { bug: 'S. aureus (MSSA)', pen: '0%', ox: '100%', vanc: '100%', dapt: '100%', linez: '100%', clinda: '80%', tmp: '98%', doxy: '99%' },
    { bug: 'S. aureus (MRSA)', pen: '0%', ox: '0%', vanc: '100%', dapt: '100%', linez: '100%', clinda: '70%', tmp: '95%', doxy: '95%' },
    { bug: 'S. pneumoniae', pen: '65%', ox: 'N/A', vanc: '100%', dapt: '100%', linez: '100%', clinda: '75%', tmp: '80%', doxy: '85%' },
    { bug: 'E. faecalis', pen: '100%', ox: '0%', vanc: '98%', dapt: '100%', linez: '100%', clinda: '0%', tmp: '0%', doxy: '0%' },
    { bug: 'E. faecium', pen: '10%', ox: '0%', vanc: '25%', dapt: '100%', linez: '100%', clinda: '0%', tmp: '0%', doxy: '0%' }
  ]
};

const ClinicalIDApp = () => {
  const [currentView, setCurrentView] = useState('home');
  const [selectedInfection, setSelectedInfection] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [menuOpen, setMenuOpen] = useState(false);

  // Common styles for "Glass" components (Blue Glossy Palette)
  const glassCard = "bg-blue-950/40 backdrop-blur-xl border border-blue-500/30 shadow-xl shadow-blue-900/20 rounded-2xl transition-all duration-300 relative overflow-hidden";
  const glassInput = "w-full bg-blue-900/30 border border-blue-500/30 rounded-xl px-4 py-3 text-white placeholder-blue-300/50 focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none transition-all font-medium";
  const glassButton = "bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-lg shadow-blue-500/30 backdrop-blur-sm border border-blue-400/30";
  const glassButtonSecondary = "bg-white/10 hover:bg-white/20 text-blue-100 border border-white/10 backdrop-blur-md shadow-sm";

  // Navigation Components
  const NavBar = () => (
    <div className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-white/10 shadow-lg">
      <div className="max-w-7xl mx-auto flex justify-between items-center p-4">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => {setCurrentView('home'); setActiveCategory('All');}}>
          <div className="bg-gradient-to-tr from-blue-500 to-indigo-500 p-2.5 rounded-xl shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              Clinical ID 
              <span className="text-[10px] font-black uppercase tracking-widest bg-blue-500/20 border border-blue-400/30 text-blue-300 px-2 py-0.5 rounded-full">Acute Care</span>
            </h1>
          </div>
        </div>
        
        <button onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden p-2 text-blue-200 hover:bg-white/10 rounded-lg transition-colors">
          {menuOpen ? <X /> : <Menu />}
        </button>
        
        <nav className="hidden lg:flex gap-2">
          <NavButton icon={Home} label="Dashboard" view="home" />
          <NavButton icon={BookOpen} label="Guidelines" view="briefings" />
          <NavButton icon={Table} label="Antibiogram" view="antibiogram" />
          <NavButton icon={Calculator} label="Calculators" view="calculators" />
          <NavButton icon={Stethoscope} label="Consult" view="consult" />
        </nav>
      </div>
      
      {/* Mobile Menu Dropdown */}
      {menuOpen && (
        <div className="lg:hidden absolute w-full bg-slate-900/95 backdrop-blur-xl border-b border-white/10 pb-4 shadow-2xl animate-slideDown">
          <div className="px-4 flex flex-col gap-2 mt-2">
            <NavButton icon={Home} label="Dashboard" view="home" mobile />
            <NavButton icon={BookOpen} label="Guidelines" view="briefings" mobile />
            <NavButton icon={Table} label="Antibiogram" view="antibiogram" mobile />
            <NavButton icon={Calculator} label="Calculators" view="calculators" mobile />
            <NavButton icon={Stethoscope} label="Consult" view="consult" mobile />
          </div>
        </div>
      )}
    </div>
  );

  const NavButton = ({ icon: Icon, label, view, mobile }) => (
    <button
      onClick={() => { setCurrentView(view); setMenuOpen(false); if(view === 'briefings') setActiveCategory('All'); }}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-sm ${
        currentView === view 
          ? 'bg-blue-600/20 text-blue-200 border border-blue-400/30 shadow-[0_0_15px_rgba(59,130,246,0.3)]' 
          : 'text-slate-400 hover:text-white hover:bg-white/5'
      } ${mobile ? 'w-full' : ''}`}
    >
      <Icon className="w-5 h-5" />
      <span>{label}</span>
    </button>
  );

  // --- VIEWS ---

  const HomeView = () => {
    const navigateToCategory = (category) => {
        setActiveCategory(category);
        setCurrentView('briefings');
    };

    return (
      <div className="max-w-7xl mx-auto p-4 md:p-6 animate-fadeIn pb-24">
        {/* Hero Card */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="relative overflow-hidden rounded-3xl p-8 shadow-2xl group border border-white/10">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-800 z-0"></div>
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 z-0 mix-blend-overlay"></div>
            
            <div className="relative z-10">
              <h2 className="text-3xl font-bold text-white mb-2">Acute Care Companion</h2>
              <p className="text-blue-100 mb-8 max-w-md font-medium">Rapid evidence-based references for high-pressure environments.</p>
              
              <div className="flex flex-wrap gap-3">
                 <button onClick={() => setCurrentView('antibiogram')} className={`${glassButtonSecondary} px-5 py-3 rounded-xl font-bold text-sm flex items-center gap-2 transition-transform active:scale-95`}>
                    <Table className="w-4 h-4" /> OSU Antibiogram
                 </button>
                 <button onClick={() => setCurrentView('consult')} className={`${glassButton} px-5 py-3 rounded-xl font-bold text-sm flex items-center gap-2 transition-transform active:scale-95`}>
                    <Stethoscope className="w-4 h-4" /> Dosing Consult
                 </button>
              </div>
            </div>
          </div>
          
          {/* Alerts Card */}
          <div className={`${glassCard} p-6 border-l-4 border-l-red-500 relative overflow-hidden group`}>
              <div className="absolute -right-10 -top-10 w-40 h-40 bg-red-500/10 blur-[50px] rounded-full pointer-events-none"></div>
              
              <h3 className="font-bold text-red-400 flex items-center gap-2 mb-4 text-lg">
                  <AlertTriangle className="w-5 h-5 animate-pulse" /> Critical Alerts (Ohio)
              </h3>
              <ul className="space-y-4 text-sm text-slate-300 font-medium">
                  <li className="flex items-start gap-3 bg-white/5 p-3 rounded-lg border border-white/5 shadow-inner">
                      <span className="text-red-400 font-bold mt-0.5">•</span>
                      <span>Sepsis: 1h bundle target (Lactate, Cx, Abx, Fluid).</span>
                  </li>
                  <li className="flex items-start gap-3 bg-white/5 p-3 rounded-lg border border-white/5 shadow-inner">
                      <span className="text-red-400 font-bold mt-0.5">•</span>
                      <span>Resistance: OSU MRSA rates ~45%. PsA Cipro susceptibility ~70%.</span>
                  </li>
                   <li className="flex items-start gap-3 bg-white/5 p-3 rounded-lg border border-white/5 shadow-inner">
                      <span className="text-red-400 font-bold mt-0.5">•</span>
                      <span>Renal: Always verify CrCl for Vanc/Pip-Tazo/Cefepime.</span>
                  </li>
              </ul>
          </div>
        </div>

        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-400" />
          Quick Access
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <CategoryCard label="Respiratory" count="CAP / HAP / COPD" icon={Activity} color="blue" onClick={() => navigateToCategory('Respiratory')} />
          <CategoryCard label="Abdominal" count="Surgical / GI / SBP" icon={Stethoscope} color="orange" onClick={() => navigateToCategory('Abdominal')} />
          <CategoryCard label="Urinary" count="UTI / Pyelo / Prostatitis" icon={Droplet} color="yellow" onClick={() => navigateToCategory('Urinary')} />
          <CategoryCard label="Skin & Soft Tissue" count="Cellulitis / Bites / NecFasc" icon={Shield} color="red" onClick={() => navigateToCategory('Skin')} />
          <CategoryCard label="CNS" count="Meningitis" icon={Brain} color="purple" onClick={() => navigateToCategory('CNS')} />
          <CategoryCard label="Systemic" count="Sepsis / Neutropenia" icon={Zap} color="pink" onClick={() => navigateToCategory('Systemic')} />
        </div>
      </div>
    );
  };

  const CategoryCard = ({ label, count, icon: Icon, color, onClick }) => {
    // Deep Gloss Colors
    const colors = {
        blue: 'from-blue-500/20 to-blue-600/10 text-blue-200 border-blue-500/30 hover:border-blue-400',
        red: 'from-red-500/20 to-red-600/10 text-red-200 border-red-500/30 hover:border-red-400',
        orange: 'from-orange-500/20 to-orange-600/10 text-orange-200 border-orange-500/30 hover:border-orange-400',
        yellow: 'from-yellow-500/20 to-yellow-600/10 text-yellow-200 border-yellow-500/30 hover:border-yellow-400',
        purple: 'from-purple-500/20 to-purple-600/10 text-purple-200 border-purple-500/30 hover:border-purple-400',
        pink: 'from-pink-500/20 to-pink-600/10 text-pink-200 border-pink-500/30 hover:border-pink-400'
    };
    return (
        <button 
          onClick={onClick} 
          className={`bg-gradient-to-br ${colors[color]} border backdrop-blur-xl p-5 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-${color}-900/20 text-left group w-full relative overflow-hidden`}
        >
            <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className={`w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-inner`}>
              <Icon className="w-6 h-6 opacity-90" />
            </div>
            <div className="font-bold text-lg relative z-10">{label}</div>
            <div className="text-xs opacity-75 font-medium relative z-10">{count}</div>
        </button>
    )
  };

  // --- ANTIBIOGRAM VIEW ---
  const AntibiogramView = () => {
    const [tab, setTab] = useState('gramNeg');

    const Cell = ({ val }) => {
      const num = parseInt(val);
      let color = 'text-slate-300';
      if(!isNaN(num)) {
        if(num >= 90) color = 'text-green-400 font-bold';
        else if(num >= 80) color = 'text-yellow-400 font-bold';
        else color = 'text-red-400 font-bold';
      }
      return <td className={`p-4 text-sm border-b border-white/5 ${color}`}>{val}</td>
    };

    return (
      <div className="max-w-7xl mx-auto p-4 md:p-6 animate-fadeIn pb-24">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-3 text-white">
              <div className="p-2 bg-red-500/20 rounded-lg border border-red-500/30">
                <Table className="w-6 h-6 text-red-400" />
              </div>
              OSU Antibiogram (2025 Data)
          </h2>
        </div>

        <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-xl mb-6 text-sm text-red-200 flex gap-3 shadow-lg">
           <AlertTriangle className="w-5 h-5 flex-shrink-0" />
           <p><strong>Disclaimer:</strong> This data is representative of a major academic medical center in Ohio (e.g., OSU Wexner). Always verify with official internal pharmacy documents.</p>
        </div>

        <div className="flex flex-wrap gap-3 mb-6">
          <button 
            onClick={() => setTab('gramNeg')} 
            className={`flex-grow md:flex-grow-0 px-6 py-3 rounded-xl font-bold text-sm transition-all border text-center shadow-lg ${tab === 'gramNeg' ? 'bg-white text-slate-900 border-white shadow-[0_0_20px_rgba(255,255,255,0.2)]' : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'}`}
          >
            Gram Negative
          </button>
          <button 
            onClick={() => setTab('gramPos')} 
            className={`flex-grow md:flex-grow-0 px-6 py-3 rounded-xl font-bold text-sm transition-all border text-center shadow-lg ${tab === 'gramPos' ? 'bg-white text-slate-900 border-white shadow-[0_0_20px_rgba(255,255,255,0.2)]' : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'}`}
          >
            Gram Positive
          </button>
        </div>

        <div className={`${glassCard} overflow-x-auto`}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/10">
                <th className="p-4 text-xs font-black uppercase text-slate-400 sticky left-0 bg-slate-900 z-10 shadow-r">Organism</th>
                {tab === 'gramNeg' ? (
                  <>
                    <th className="p-4 text-xs font-black uppercase text-slate-400">Amp</th>
                    <th className="p-4 text-xs font-black uppercase text-slate-400">Augmentin</th>
                    <th className="p-4 text-xs font-black uppercase text-slate-400">Cephalexin</th>
                    <th className="p-4 text-xs font-black uppercase text-slate-400">Ceftriaxone</th>
                    <th className="p-4 text-xs font-black uppercase text-blue-400">Cefepime</th>
                    <th className="p-4 text-xs font-black uppercase text-blue-400">Pip/Tazo</th>
                    <th className="p-4 text-xs font-black uppercase text-purple-400">Meropenem</th>
                    <th className="p-4 text-xs font-black uppercase text-slate-400">Cipro</th>
                    <th className="p-4 text-xs font-black uppercase text-slate-400">Nitro</th>
                  </>
                ) : (
                  <>
                    <th className="p-4 text-xs font-black uppercase text-slate-400">Penicillin</th>
                    <th className="p-4 text-xs font-black uppercase text-slate-400">Oxacillin</th>
                    <th className="p-4 text-xs font-black uppercase text-blue-400">Vanc</th>
                    <th className="p-4 text-xs font-black uppercase text-slate-400">Dapto</th>
                    <th className="p-4 text-xs font-black uppercase text-slate-400">Linezolid</th>
                    <th className="p-4 text-xs font-black uppercase text-slate-400">Clinda</th>
                    <th className="p-4 text-xs font-black uppercase text-slate-400">Bactrim</th>
                    <th className="p-4 text-xs font-black uppercase text-slate-400">Doxy</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {ANTIBIOGRAM_DATA[tab].map((row, i) => (
                <tr key={i} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 text-sm font-bold text-white border-b border-white/5 sticky left-0 bg-slate-900/95 shadow-r">{row.bug}</td>
                  {tab === 'gramNeg' ? (
                    <>
                      <Cell val={row.amp} />
                      <Cell val={row.amoxClav} />
                      <Cell val={row.ceph} />
                      <Cell val={row.ctx} />
                      <Cell val={row.cefepime} />
                      <Cell val={row.zosyn} />
                      <Cell val={row.mero} />
                      <Cell val={row.cipro} />
                      <Cell val={row.nitro} />
                    </>
                  ) : (
                    <>
                      <Cell val={row.pen} />
                      <Cell val={row.ox} />
                      <Cell val={row.vanc} />
                      <Cell val={row.dapt} />
                      <Cell val={row.linez} />
                      <Cell val={row.clinda} />
                      <Cell val={row.tmp} />
                      <Cell val={row.doxy} />
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // --- BRIEFINGS VIEW ---
  const BriefingsView = () => {
    const [filter, setFilter] = useState('');
    
    const filtered = Object.values(INFECTIONS_DB).filter(inf => {
      const matchesSearch = inf.name.toLowerCase().includes(filter.toLowerCase()) || 
                            inf.category.toLowerCase().includes(filter.toLowerCase());
      const matchesCategory = activeCategory === 'All' || inf.category === activeCategory;
      return matchesSearch && matchesCategory;
    });

    const categories = ['All', 'Respiratory', 'Abdominal', 'Urinary', 'Skin', 'CNS', 'Systemic'];

    return (
      <div className="max-w-7xl mx-auto p-4 md:p-6 animate-fadeIn pb-20">
         <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <h2 className="text-2xl font-bold flex items-center gap-3 text-white">
                <div className="p-2 bg-blue-600/20 rounded-lg border border-blue-500/30">
                  <BookOpen className="w-6 h-6 text-blue-400" />
                </div>
                Guidelines
            </h2>
            <div className="relative w-full md:w-72 group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-300 group-focus-within:text-blue-100 transition-colors" />
                <input 
                    type="text" 
                    placeholder="Search pathogens, infections..." 
                    className={`${glassInput} pl-10`}
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                />
            </div>
         </div>

         {/* Updated to Floating/Wrapping layout */}
         <div className="flex flex-wrap gap-3 mb-6">
            {categories.map(cat => (
                <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`flex-grow md:flex-grow-0 px-4 py-3 rounded-xl text-sm font-bold transition-all border text-center shadow-lg ${
                        activeCategory === cat 
                        ? 'bg-blue-600 text-white border-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.4)]' 
                        : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white'
                    }`}
                >
                    {cat}
                </button>
            ))}
         </div>

         <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.length > 0 ? (
                filtered.map(inf => (
                    <div 
                      key={inf.id} 
                      className={`${glassCard} p-6 cursor-pointer hover:bg-blue-900/40 hover:border-blue-400/50 group relative overflow-hidden`} 
                      onClick={() => setSelectedInfection(inf)}
                    >
                        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-blue-400 to-purple-400 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="flex justify-between items-start mb-3">
                            <span className="text-[10px] font-black uppercase tracking-wider text-blue-200 bg-blue-500/20 border border-blue-400/20 px-2 py-1 rounded">{inf.category}</span>
                            {inf.severity === 'Critical' && <AlertCircle className="w-4 h-4 text-red-400 animate-pulse" />}
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2 group-hover:text-blue-300 transition-colors">{inf.name}</h3>
                        <p className="text-sm text-slate-300 truncate">{inf.presentation.join(', ')}</p>
                        
                        <div className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-400 group-hover:text-white transition-colors">
                          <span className="w-full h-[1px] bg-white/10"></span>
                          <span>View Protocol</span>
                        </div>
                    </div>
                ))
            ) : (
                <div className="col-span-full p-12 text-center text-slate-400 border border-white/10 rounded-2xl border-dashed bg-white/5">
                    <p>No guidelines found for this category.</p>
                </div>
            )}
         </div>

         {selectedInfection && (
             <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[60] flex justify-end" onClick={(e) => e.target === e.currentTarget && setSelectedInfection(null)}>
                 <div className="w-full md:w-[600px] bg-slate-900 h-full overflow-y-auto shadow-2xl animate-slideLeft border-l border-white/10">
                    <div className="sticky top-0 bg-slate-900/95 backdrop-blur-xl p-6 border-b border-white/5 z-10 flex justify-between items-center">
                        <button onClick={() => setSelectedInfection(null)} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
                            <ArrowLeft className="w-5 h-5" /> <span className="font-medium">Back</span>
                        </button>
                        <div className={`px-3 py-1 rounded-full text-xs font-bold border ${
                                selectedInfection.severity === 'Critical' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                                selectedInfection.severity === 'Severe' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' : 'bg-green-500/10 text-green-400 border-green-500/20'
                            }`}>
                            {selectedInfection.severity} SEVERITY
                        </div>
                    </div>
                    <div className="p-6">
                        <h2 className="text-3xl font-bold text-white mb-6 leading-tight">{selectedInfection.name}</h2>
                        <div className="space-y-6">
                            <div className="bg-slate-800/50 p-5 rounded-2xl border border-white/5">
                                <h4 className="font-bold text-slate-300 mb-3 flex items-center gap-2 text-sm uppercase tracking-wider">
                                    <Activity className="w-4 h-4 text-blue-400" /> Common Pathogens
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {selectedInfection.organisms.map((org, i) => (
                                        <span key={i} className="bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-sm text-slate-200 font-medium shadow-sm">{org.name}</span>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-300 mb-4 flex items-center gap-2 text-sm uppercase tracking-wider">
                                    <Pill className="w-4 h-4 text-green-400" /> Treatment Protocols
                                </h4>
                                <div className="space-y-4">
                                    {selectedInfection.treatments.map((tx, i) => (
                                        <div key={i} className="bg-slate-800/30 border border-white/10 rounded-2xl p-5 hover:border-blue-500/30 transition-colors">
                                            <div className="font-bold text-blue-300 mb-2 text-sm uppercase tracking-wide">{tx.scenario}</div>
                                            <div className="text-xl font-bold text-white mb-4 leading-snug">{tx.rx}</div>
                                            <div className="grid grid-cols-2 gap-3 text-sm">
                                                <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-xl">
                                                    <span className="block text-[10px] text-blue-400 uppercase font-black mb-1">Duration</span>
                                                    <span className="text-blue-100 font-medium">{tx.duration}</span>
                                                </div>
                                                <div className="bg-orange-500/10 border border-orange-500/20 p-3 rounded-xl">
                                                    <span className="block text-[10px] text-orange-400 uppercase font-black mb-1">Renal</span>
                                                    <span className="text-orange-100 font-medium">{tx.renal_adjust}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="bg-yellow-500/10 border border-yellow-500/20 p-5 rounded-2xl shadow-sm">
                                {selectedInfection.pearls.map((pearl, i) => (
                                    <div key={i}>
                                        <h4 className="font-bold text-yellow-400 flex items-center gap-2 mb-2 text-sm uppercase tracking-wider">
                                            <Zap className="w-4 h-4" /> {pearl.title}
                                        </h4>
                                        <p className="text-sm text-yellow-100/90 leading-relaxed font-medium">{pearl.content}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                 </div>
             </div>
         )}
      </div>
    );
  };

  // --- CALCULATORS VIEW ---
  const CalculatorsView = () => {
    const [activeTab, setActiveTab] = useState('qsofa');
    
    const calcTabs = [
      { id: 'qsofa', label: 'qSOFA' },
      { id: 'vanc', label: 'Vancomycin' },
      { id: 'calcium', label: 'Ca++ Correction' },
      { id: 'wells', label: 'Wells PE' },
      { id: 'qtc', label: 'QTc' },
      { id: 'crcl', label: 'CrCl (Solo)' },
      { id: 'map', label: 'MAP' },
      { id: 'curb65', label: 'CURB-65' },
      { id: 'lrinec', label: 'LRINEC' },
    ];
    
    return (
      <div className="max-w-4xl mx-auto p-4 md:p-6 animate-fadeIn pb-24">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-white">
            <div className="p-2 bg-purple-500/20 rounded-lg border border-purple-500/30">
              <Calculator className="w-6 h-6 text-purple-400" /> 
            </div>
            Clinical Calculators
        </h2>
        
        {/* Changed from overflow scroll to wrapping grid/flex for visibility */}
        <div className="flex flex-wrap gap-3 mb-8">
            {calcTabs.map(tab => (
               <button 
                 key={tab.id}
                 onClick={() => setActiveTab(tab.id)} 
                 className={`flex-grow md:flex-grow-0 px-4 py-3 rounded-xl text-sm font-bold transition-all border text-center shadow-lg ${activeTab === tab.id ? 'bg-white text-slate-900 border-white shadow-[0_0_15px_rgba(255,255,255,0.3)]' : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white'}`}
               >
                 {tab.label}
               </button>
            ))}
        </div>

        <div className={`${glassCard} p-6 md:p-8 min-h-[400px]`}>
            {activeTab === 'qsofa' && <QSOFACalculator />}
            {activeTab === 'vanc' && <VancomycinCalculator />}
            {activeTab === 'map' && <MAPCalculator />}
            {activeTab === 'curb65' && <CURB65Calculator />}
            {activeTab === 'lrinec' && <LRINECCalculator />}
            {activeTab === 'calcium' && <CalciumCalculator />}
            {activeTab === 'wells' && <WellsCalculator />}
            {activeTab === 'qtc' && <QTcCalculator />}
            {activeTab === 'crcl' && <CrClCalculator />}
        </div>
      </div>
    );
  };

  // --- INDIVIDUAL CALCULATOR COMPONENTS ---

  const CalciumCalculator = () => {
    const [ca, setCa] = useState('');
    const [alb, setAlb] = useState('');
    const result = ca && alb ? (parseFloat(ca) + 0.8 * (4.0 - parseFloat(alb))).toFixed(2) : null;

    return (
      <div className="animate-fadeIn">
        <h3 className="text-xl font-bold text-white mb-4">Corrected Calcium</h3>
        <p className="text-slate-400 mb-6 text-sm">Corrects serum calcium for low albumin levels.</p>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <input type="number" placeholder="Serum Ca (mg/dL)" value={ca} onChange={e => setCa(e.target.value)} className={glassInput} />
          <input type="number" placeholder="Albumin (g/dL)" value={alb} onChange={e => setAlb(e.target.value)} className={glassInput} />
        </div>
        {result && <ResultDisplay score={result} title="Corrected Calcium" color="text-blue-400" bg="bg-blue-500/20 border-blue-500/50" result={`${result} mg/dL`} subresult="Normal range: 8.5 - 10.5 mg/dL" />}
      </div>
    )
  }

  const WellsCalculator = () => {
    const [dvt, setDvt] = useState(false);
    const [alt, setAlt] = useState(false);
    const [hr, setHr] = useState(false);
    const [immob, setImmob] = useState(false);
    const [hist, setHist] = useState(false);
    const [hemop, setHemop] = useState(false);
    const [malignancy, setMalignancy] = useState(false);

    const score = (dvt ? 3 : 0) + (alt ? 3 : 0) + (hr ? 1.5 : 0) + (immob ? 1.5 : 0) + (hist ? 1.5 : 0) + (hemop ? 1 : 0) + (malignancy ? 1 : 0);
    const risk = score > 6 ? 'High Risk' : score >= 2 ? 'Moderate Risk' : 'Low Risk';
    const color = score > 6 ? 'text-red-400' : score >= 2 ? 'text-yellow-400' : 'text-green-400';

    return (
      <div className="animate-fadeIn">
        <h3 className="text-xl font-bold text-white mb-4">Wells' Criteria for PE</h3>
        <div className="space-y-3 mb-6">
          <CheckboxRow label="Clinical Signs of DVT" subtext="+3.0" checked={dvt} onChange={setDvt} />
          <CheckboxRow label="PE is #1 Diagnosis (or equally likely)" subtext="+3.0" checked={alt} onChange={setAlt} />
          <CheckboxRow label="Heart Rate > 100" subtext="+1.5" checked={hr} onChange={setHr} />
          <CheckboxRow label="Immobilization / Surgery (4wks)" subtext="+1.5" checked={immob} onChange={setImmob} />
          <CheckboxRow label="Previous DVT/PE" subtext="+1.5" checked={hist} onChange={setHist} />
          <CheckboxRow label="Hemoptysis" subtext="+1.0" checked={hemop} onChange={setHemop} />
          <CheckboxRow label="Malignancy (Active/Palliative)" subtext="+1.0" checked={malignancy} onChange={setMalignancy} />
        </div>
        <ResultDisplay score={score} title="Wells Score" color={color} bg={`bg-slate-800/50 border-white/10`} result={risk} subresult={score > 4 ? "PE Likely. Consider CT Angio." : "PE Unlikely. Consider D-Dimer."} />
      </div>
    )
  }

  const QTcCalculator = () => {
    const [qt, setQt] = useState('');
    const [hr, setHr] = useState('');
    const qtc = qt && hr ? (parseFloat(qt) / Math.sqrt(60 / parseFloat(hr))).toFixed(0) : null;

    return (
      <div className="animate-fadeIn">
        <h3 className="text-xl font-bold text-white mb-4">Bazett's QTc Formula</h3>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <input type="number" placeholder="QT Interval (msec)" value={qt} onChange={e => setQt(e.target.value)} className={glassInput} />
          <input type="number" placeholder="Heart Rate (bpm)" value={hr} onChange={e => setHr(e.target.value)} className={glassInput} />
        </div>
        {qtc && <ResultDisplay score={qtc} title="QTc Interval" color={qtc > 500 ? 'text-red-400' : 'text-green-400'} bg={qtc > 500 ? 'bg-red-500/20 border-red-500/50' : 'bg-green-500/20 border-green-500/50'} result={`${qtc} ms`} subresult={qtc > 500 ? "Prolonged. Risk of Torsades." : "Normal Range."} />}
      </div>
    )
  }

  const CrClCalculator = () => {
    const [age, setAge] = useState('');
    const [weight, setWeight] = useState('');
    const [creatinine, setCr] = useState('');
    const [sex, setSex] = useState('male');
    
    let crcl = null;
    if (age && weight && creatinine) {
      crcl = ((140 - parseInt(age)) * parseFloat(weight)) / (72 * parseFloat(creatinine));
      if (sex === 'female') crcl *= 0.85;
      crcl = crcl.toFixed(1);
    }

    return (
      <div className="animate-fadeIn">
        <h3 className="text-xl font-bold text-white mb-4">Cockcroft-Gault CrCl</h3>
        <div className="space-y-4 mb-6">
          <div className="flex bg-blue-900/30 rounded-xl p-1 border border-blue-500/30">
             <button onClick={() => setSex('male')} className={`flex-1 text-sm py-2 rounded-lg font-medium transition-all ${sex === 'male' ? 'bg-blue-600 shadow-lg text-white' : 'text-slate-400 hover:text-white'}`}>Male</button>
             <button onClick={() => setSex('female')} className={`flex-1 text-sm py-2 rounded-lg font-medium transition-all ${sex === 'female' ? 'bg-pink-600 shadow-lg text-white' : 'text-slate-400 hover:text-white'}`}>Female</button>
          </div>
          <input type="number" placeholder="Age" value={age} onChange={e => setAge(e.target.value)} className={glassInput} />
          <input type="number" placeholder="Weight (kg)" value={weight} onChange={e => setWeight(e.target.value)} className={glassInput} />
          <input type="number" placeholder="Creatinine (mg/dL)" value={creatinine} onChange={e => setCr(e.target.value)} className={glassInput} />
        </div>
        {crcl && <ResultDisplay score={crcl} title="Calculated CrCl" color={crcl < 50 ? 'text-red-400' : 'text-green-400'} bg={crcl < 50 ? 'bg-red-500/20 border-red-500/50' : 'bg-green-500/20 border-green-500/50'} result={`${crcl} mL/min`} subresult={crcl < 50 ? "Renal Impairment. Adjust meds." : "Normal Function."} />}
      </div>
    )
  }

  // Reuse existing components...
  const CURB65Calculator = () => {
    const [confusion, setConfusion] = useState(false);
    const [urea, setUrea] = useState(false);
    const [rr, setRR] = useState(false);
    const [bp, setBP] = useState(false);
    const [age, setAge] = useState(false);

    const score = (confusion ? 1 : 0) + (urea ? 1 : 0) + (rr ? 1 : 0) + (bp ? 1 : 0) + (age ? 1 : 0);
    
    let mortality = '0.6%';
    let disposition = 'Low Risk. Consider Home Treatment.';
    let color = 'text-green-400';
    let bg = 'bg-green-500/20 border-green-500/50';

    if (score === 1) { mortality = '2.7%'; disposition = 'Low Risk. Consider Home Treatment.'; }
    if (score === 2) { mortality = '6.8%'; disposition = 'Moderate Risk. Consider Short Inpatient Stay.'; color = 'text-yellow-400'; bg = 'bg-yellow-500/20 border-yellow-500/50'; }
    if (score === 3) { mortality = '14%'; disposition = 'Severe Risk. Manage as Severe Pneumonia.'; color = 'text-orange-400'; bg = 'bg-orange-500/20 border-orange-500/50'; }
    if (score >= 4) { mortality = '27.8%'; disposition = 'Highest Risk. Consider ICU Admission.'; color = 'text-red-400'; bg = 'bg-red-500/20 border-red-500/50'; }

    return (
      <div className="animate-fadeIn">
        <h3 className="text-xl font-bold text-white mb-2">CURB-65 Score</h3>
        <p className="text-slate-400 mb-6 text-sm">Pneumonia severity and disposition stratification.</p>
        <div className="space-y-3 mb-8">
           <CheckboxRow label="Confusion" subtext="New onset" checked={confusion} onChange={setConfusion} />
           <CheckboxRow label="Urea > 7 mmol/L" subtext="BUN > 19 mg/dL" checked={urea} onChange={setUrea} />
           <CheckboxRow label="Resp Rate ≥ 30" subtext="/min" checked={rr} onChange={setRR} />
           <CheckboxRow label="Blood Pressure" subtext="SBP < 90 or DBP ≤ 60" checked={bp} onChange={setBP} />
           <CheckboxRow label="Age ≥ 65" subtext="Years" checked={age} onChange={setAge} />
        </div>
        <ResultDisplay score={score} title="CURB-65 Score" color={color} bg={bg} result={disposition} subresult={`Mortality Risk: ${mortality}`} />
      </div>
    );
  };

  const LRINECCalculator = () => {
     const [crp, setCrp] = useState(0);
     const [wbc, setWbc] = useState(0);
     const [hgb, setHgb] = useState(0);
     const [na, setNa] = useState(0);
     const [cr, setCr] = useState(0);
     const [glu, setGlu] = useState(0);

     const score = crp + wbc + hgb + na + cr + glu;
     let risk = 'Low Risk (<50%)';
     let color = 'text-green-400';
     let bg = 'bg-green-500/20 border-green-500/50';

     if (score >= 6) { risk = 'Intermediate Risk (50-75%)'; color = 'text-yellow-400'; bg = 'bg-yellow-500/20 border-yellow-500/50'; }
     if (score >= 8) { risk = 'High Risk (>75%)'; color = 'text-red-400'; bg = 'bg-red-500/20 border-red-500/50'; }

     return (
        <div className="animate-fadeIn">
           <h3 className="text-xl font-bold text-white mb-2">LRINEC Score</h3>
           <p className="text-slate-400 mb-6 text-sm">Necrotizing Fasciitis Risk Assessment.</p>
           
           <div className="space-y-4 mb-8">
              <SelectRow label="CRP (mg/L)" value={crp} onChange={setCrp} options={[
                  {label: '< 150', val: 0}, {label: '≥ 150', val: 4}
              ]} />
              <SelectRow label="WBC Count" value={wbc} onChange={setWbc} options={[
                  {label: '< 15', val: 0}, {label: '15-25', val: 1}, {label: '> 25', val: 2}
              ]} />
              <SelectRow label="Hemoglobin" value={hgb} onChange={setHgb} options={[
                  {label: '> 13.5', val: 0}, {label: '11-13.5', val: 1}, {label: '< 11', val: 2}
              ]} />
              <SelectRow label="Sodium" value={na} onChange={setNa} options={[
                  {label: '≥ 135', val: 0}, {label: '< 135', val: 2}
              ]} />
              <SelectRow label="Creatinine" value={cr} onChange={setCr} options={[
                  {label: '≤ 1.6', val: 0}, {label: '> 1.6', val: 2}
              ]} />
              <SelectRow label="Glucose" value={glu} onChange={setGlu} options={[
                  {label: '≤ 180', val: 0}, {label: '> 180', val: 1}
              ]} />
           </div>

           <ResultDisplay score={score} title="LRINEC Score" color={color} bg={bg} result={risk} subresult="Probability of Necrotizing Fasciitis" />
        </div>
     );
  };

  const CheckboxRow = ({ label, subtext, checked, onChange }) => (
     <label className={`flex items-center p-4 rounded-xl border transition-all cursor-pointer shadow-sm ${checked ? 'bg-blue-600/30 border-blue-400/50' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
        <input type="checkbox" checked={checked} onChange={() => onChange(!checked)} className="w-5 h-5 mr-4 rounded bg-slate-800 border-slate-600 text-blue-500 focus:ring-blue-500 focus:ring-offset-slate-900" />
        <div>
            <div className={`font-bold ${checked ? 'text-blue-200' : 'text-slate-200'}`}>{label}</div>
            <div className="text-xs text-slate-400 font-semibold">{subtext}</div>
        </div>
     </label>
  );

  const SelectRow = ({ label, value, onChange, options }) => (
      <div className="bg-white/5 border border-white/10 rounded-xl p-4 shadow-sm">
          <label className="block text-xs font-bold text-slate-400 uppercase mb-2">{label}</label>
          <div className="flex flex-wrap gap-2">
              {options.map((opt, i) => (
                  <button 
                    key={i}
                    onClick={() => onChange(opt.val)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-all border shadow-sm ${value === opt.val ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-800 border-white/10 text-slate-400 hover:text-white hover:border-white/20'}`}
                  >
                      {opt.label}
                  </button>
              ))}
          </div>
      </div>
  );

  const ResultDisplay = ({ score, title, color, bg, result, subresult }) => (
      <div className={`p-6 rounded-2xl text-center border transition-all duration-500 shadow-md ${bg}`}>
          <div className={`text-xs font-black uppercase tracking-widest mb-2 ${color}`}>{title}</div>
          <div className="text-5xl font-black text-white mb-3 drop-shadow-md">{score}</div>
          <div className="font-bold text-lg text-white mb-1">{result}</div>
          <div className="text-sm text-slate-300 font-medium">{subresult}</div>
      </div>
  );

  const QSOFACalculator = () => {
    const [rr, setRR] = useState(false);
    const [ams, setAMS] = useState(false);
    const [sbp, setSBP] = useState(false);
    const score = (rr ? 1 : 0) + (ams ? 1 : 0) + (sbp ? 1 : 0);

    return (
        <div className="animate-fadeIn">
            <h3 className="text-xl font-bold text-white mb-2">qSOFA Score</h3>
            <p className="text-slate-400 mb-8 text-sm">Bedside prompt to identify patients with suspected infection who are at greater risk for a poor outcome.</p>
            
            <div className="space-y-4 mb-8">
                <CheckboxRow label="Respiratory Rate ≥ 22" subtext="Tachypnea" checked={rr} onChange={setRR} />
                <CheckboxRow label="Altered Mentation" subtext="GCS < 15" checked={ams} onChange={setAMS} />
                <CheckboxRow label="Systolic BP ≤ 100 mmHg" subtext="Hypotension" checked={sbp} onChange={setSBP} />
            </div>

            <ResultDisplay 
                score={score} 
                title="Score Result"
                color={score >= 2 ? 'text-red-400' : 'text-green-400'}
                bg={score >= 2 ? 'bg-red-500/20 border-red-500/50' : 'bg-green-500/20 border-green-500/50'}
                result={score >= 2 ? 'High Risk' : 'Low Risk'}
                subresult={score >= 2 ? 'Mortality > 10%. Assess for organ dysfunction.' : 'Continue to monitor.'}
            />
        </div>
    );
  };

  const VancomycinCalculator = () => {
    const [weight, setWeight] = useState('');
    const [crcl, setCrcl] = useState('');
    const [result, setResult] = useState(null);

    const calculate = () => {
        const w = parseFloat(weight);
        const c = parseFloat(crcl);
        if(!w || !c) return;

        // Loading Dose: 20-25 mg/kg (Max 2.5g)
        let loadRaw = w * 25;
        let load = Math.min(Math.round(loadRaw/250)*250, 2500); 

        // Maintenance Frequency
        let freq = 'Q12H';
        let dose = Math.round((w * 15)/250)*250; 
        if (dose > 2000) dose = 2000;

        if (c > 90) freq = 'Q8H or Q12H';
        else if (c > 60) freq = 'Q12H';
        else if (c > 45) freq = 'Q18H or Q24H';
        else if (c > 30) freq = 'Q24H';
        else if (c > 15) freq = 'Q48H or Dose by Levels';
        else freq = 'Dose by Level / HD Protocol';

        setResult({ load, dose, freq });
    };

    return (
        <div className="animate-fadeIn">
            <h3 className="text-xl font-bold text-white mb-4">Empiric Vancomycin Dosing</h3>
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 mb-8 flex gap-3 shadow-sm">
                <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0" />
                <p className="text-sm text-yellow-200 font-medium">
                    Estimates for normal weight/obese. <span className="font-bold text-white">Check Trough/AUC</span> before 4th dose.
                </p>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-8">
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Weight (kg)</label>
                    <input type="number" value={weight} onChange={e => setWeight(e.target.value)} className={glassInput} placeholder="kg" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">CrCl (mL/min)</label>
                    <input type="number" value={crcl} onChange={e => setCrcl(e.target.value)} className={glassInput} placeholder="mL/min" />
                </div>
            </div>
            
            <button onClick={calculate} className={`${glassButton} w-full py-4 rounded-xl font-bold text-lg mb-8 transition-transform active:scale-95`}>
                Calculate Regimen
            </button>

            {result && (
                <div className="grid grid-cols-2 gap-4 animate-slideUp">
                    <div className="bg-blue-600/20 border border-blue-500/40 p-5 rounded-2xl text-center shadow-[0_0_20px_rgba(37,99,235,0.2)]">
                        <div className="text-xs text-blue-300 font-bold uppercase tracking-wider mb-2">Loading Dose</div>
                        <div className="text-3xl font-black text-white mb-1">{result.load} mg</div>
                        <div className="text-[10px] text-blue-200/60 uppercase font-bold">IV x1 Over 2-3h</div>
                    </div>
                    <div className="bg-green-600/20 border border-green-500/40 p-5 rounded-2xl text-center shadow-[0_0_20px_rgba(34,197,94,0.2)]">
                        <div className="text-xs text-green-300 font-bold uppercase tracking-wider mb-2">Maintenance</div>
                        <div className="text-3xl font-black text-white mb-1">{result.dose} mg</div>
                        <div className="text-sm font-bold text-green-200">{result.freq}</div>
                    </div>
                </div>
            )}
        </div>
    );
  };

  const MAPCalculator = () => {
    const [sbp, setSbp] = useState('');
    const [dbp, setDbp] = useState('');
    
    const map = sbp && dbp ? Math.round(((2 * parseFloat(dbp)) + parseFloat(sbp)) / 3) : null;

    return (
        <div className="animate-fadeIn">
            <h3 className="text-xl font-bold text-white mb-6">Mean Arterial Pressure</h3>
            <div className="grid grid-cols-2 gap-6 mb-8">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Systolic</label>
                  <input type="number" placeholder="SBP" value={sbp} onChange={e => setSbp(e.target.value)} className={glassInput} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Diastolic</label>
                  <input type="number" placeholder="DBP" value={dbp} onChange={e => setDbp(e.target.value)} className={glassInput} />
                </div>
            </div>
            {map && (
                <ResultDisplay 
                    score={map} 
                    title="Calculated MAP" 
                    color={map < 65 ? 'text-red-400' : 'text-green-400'}
                    bg={map < 65 ? 'bg-red-500/20 border-red-500/50' : 'bg-green-500/20 border-green-500/50'}
                    result={`${map} mmHg`}
                    subresult={map < 65 ? 'Target NOT met (< 65). Vasopressors indicated.' : 'Target met (≥ 65).'}
                />
            )}
        </div>
    )
  }

  // --- CONSULT VIEW ---
  const ConsultView = () => {
    const [age, setAge] = useState('');
    const [weight, setWeight] = useState('');
    const [creatinine, setCreatinine] = useState('');
    const [gender, setGender] = useState('male');
    const [infectionId, setInfectionId] = useState('');
    const [crcl, setCrcl] = useState(null);

    // Calculate CrCl live
    useEffect(() => {
        if(age && weight && creatinine) {
            let val = ((140 - parseInt(age)) * parseFloat(weight)) / (72 * parseFloat(creatinine));
            if(gender === 'female') val *= 0.85;
            setCrcl(Math.round(val));
        } else {
            setCrcl(null);
        }
    }, [age, weight, creatinine, gender]);

    const activeInfection = INFECTIONS_DB[infectionId];
    const isRenalImpairment = crcl !== null && crcl < 50;

    return (
        <div className="max-w-4xl mx-auto p-4 md:p-6 animate-fadeIn pb-24">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-white">
                <div className="p-2 bg-indigo-500/20 rounded-lg border border-indigo-500/30">
                  <Stethoscope className="w-6 h-6 text-indigo-400" />
                </div>
                Dosing Consultant
            </h2>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
                {/* Patient Factors Card */}
                <div className="md:col-span-1 space-y-4">
                    <div className={`${glassCard} p-6`}>
                        <h3 className="font-bold text-slate-300 mb-4 text-sm uppercase tracking-wider">Patient Factors</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-slate-400 mb-1 block">Gender</label>
                                <div className="flex bg-blue-900/30 rounded-xl p-1 border border-blue-500/30">
                                    <button onClick={() => setGender('male')} className={`flex-1 text-sm py-2 rounded-lg font-medium transition-all ${gender === 'male' ? 'bg-blue-600 shadow-lg text-white' : 'text-slate-400 hover:text-white'}`}>Male</button>
                                    <button onClick={() => setGender('female')} className={`flex-1 text-sm py-2 rounded-lg font-medium transition-all ${gender === 'female' ? 'bg-pink-600 shadow-lg text-white' : 'text-slate-400 hover:text-white'}`}>Female</button>
                                </div>
                            </div>
                            <input type="number" placeholder="Age" className={glassInput} value={age} onChange={e => setAge(e.target.value)} />
                            <input type="number" placeholder="Weight (kg)" className={glassInput} value={weight} onChange={e => setWeight(e.target.value)} />
                            <input type="number" placeholder="SCr (mg/dL)" className={glassInput} value={creatinine} onChange={e => setCreatinine(e.target.value)} />
                        </div>
                        
                        {crcl !== null && (
                            <div className={`mt-6 p-4 rounded-xl text-center border transition-all shadow-sm ${crcl < 50 ? 'bg-red-500/10 border-red-500/30' : 'bg-green-500/10 border-green-500/30'}`}>
                                <div className={`text-[10px] uppercase font-black mb-1 ${crcl < 50 ? 'text-red-400' : 'text-green-400'}`}>CrCl (Cockcroft-Gault)</div>
                                <div className="text-3xl font-black text-white">{crcl}</div>
                                <div className="text-xs text-slate-400">mL/min</div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Indication & Results Card */}
                <div className="md:col-span-2">
                    <div className={`${glassCard} p-6 h-full flex flex-col`}>
                        <h3 className="font-bold text-slate-300 mb-4 text-sm uppercase tracking-wider">Select Indication</h3>
                        <select className={`${glassInput} appearance-none mb-6 bg-blue-900/40 cursor-pointer`} value={infectionId} onChange={e => setInfectionId(e.target.value)}>
                            <option value="">Choose Infection...</option>
                            {Object.values(INFECTIONS_DB).map(inf => (
                                <option key={inf.id} value={inf.id}>{inf.name}</option>
                            ))}
                        </select>

                        {activeInfection ? (
                            <div className="space-y-4 animate-slideUp flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="font-bold text-xl text-white">{activeInfection.name}</span>
                                </div>
                                
                                {isRenalImpairment && (
                                    <div className="flex items-center gap-3 p-4 bg-red-500/10 text-red-200 border border-red-500/20 rounded-xl text-sm font-bold shadow-[0_0_15px_rgba(239,68,68,0.1)]">
                                        <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-500" />
                                        Renal Impairment Detected - Dose Adjustment Required
                                    </div>
                                )}

                                <div className="space-y-4 mt-4">
                                    {activeInfection.treatments.map((tx, i) => (
                                        <div key={i} className={`border-l-4 rounded-r-xl p-5 bg-blue-900/20 shadow-sm ${isRenalImpairment ? 'border-red-500' : 'border-blue-500'}`}>
                                            <div className="font-bold text-slate-300 text-sm uppercase tracking-wide mb-2">{tx.scenario}</div>
                                            <div className="text-lg font-medium text-white mb-3">{tx.rx}</div>
                                            
                                            {isRenalImpairment ? (
                                                <div className="mt-2 text-sm font-bold text-red-200 bg-red-500/20 p-3 rounded-lg border border-red-500/20">
                                                    <span className="block text-[10px] uppercase text-red-400 font-black mb-1">Renal Adjustment</span>
                                                    {tx.renal_adjust}
                                                </div>
                                            ) : (
                                                <div className="mt-2 text-sm text-slate-400 flex items-center gap-2">
                                                    <Clock className="w-4 h-4 text-blue-400" /> Duration: <span className="text-slate-200">{tx.duration}</span>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center flex-1 min-h-[200px] text-slate-500/50">
                                <Stethoscope className="w-16 h-16 mb-4 opacity-20" />
                                <p className="text-slate-400 font-medium">Select an infection to view dosing.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 font-sans selection:bg-blue-500/30 text-white">
      {/* Global Background Gradients (Deep Glossy) */}
      <div className="fixed inset-0 z-0 bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950"></div>
      <div className="fixed top-0 left-0 w-full h-[500px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none z-0"></div>
      <div className="fixed bottom-0 right-0 w-[500px] h-[500px] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none z-0"></div>
      
      {/* Content Wrapper */}
      <div className="relative z-10">
        <NavBar />
        {currentView === 'home' && <HomeView />}
        {currentView === 'briefings' && <BriefingsView />}
        {currentView === 'antibiogram' && <AntibiogramView />}
        {currentView === 'calculators' && <CalculatorsView />}
        {currentView === 'consult' && <ConsultView />}
      </div>
    </div>
  );
};

export default ClinicalIDApp;
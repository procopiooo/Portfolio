const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// Imports
code = code.replace(
  'import { BootSequence }',
  "import { db } from './lib/firebase';\nimport { doc, getDoc } from 'firebase/firestore';\nimport { BootSequence }"
);

// Types
code = code.replace(
  'function App() {',
  `
interface EducationItem {
  id: string;
  course: string;
  school: string;
  status: string;
  description: string;
}

interface PortfolioContent {
  heroTitle: string;
  heroSubtitle: string;
  aboutText: string;
  education: EducationItem[];
  contacts: {
    email: string;
    linkedin: string;
  };
}

function App() {`
);

// State
code = code.replace(
  'const [scrolled, setScrolled] = useState(false);',
  `const [scrolled, setScrolled] = useState(false);
  const [content, setContent] = useState<PortfolioContent | null>(null);

  useEffect(() => {
    async function loadContent() {
      try {
        const docSnap = await getDoc(doc(db, 'portfolio_content', 'main'));
        if (docSnap.exists()) {
          setContent(docSnap.data() as PortfolioContent);
        }
      } catch (err) {
        console.error("Error loading content", err);
      }
    }
    loadContent();
  }, []);
`
);

// Hero Title
code = code.replace(
  '{/* Dynamic Name with Terminal Effect */}',
  `{/* Dynamic Name with Terminal Effect */}
            <h1 className="text-4xl md:text-7xl font-black mb-6 tracking-tighter">
              {content?.heroTitle || (
                <>
                  Engenheiro de Redes & <br />
                  <span className="italic font-serif text-emerald-500 font-light">Desenvolvedor</span>
                </>
              )}
            </h1>`
);
// wait, the hero title in the original file is already there. Let's do a more precise replacement.

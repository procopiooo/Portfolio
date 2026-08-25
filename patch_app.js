import fs from 'fs';

let code = fs.readFileSync('src/App.tsx', 'utf-8');

// Imports
code = code.replace(
  'import { AdminPanel } from "./components/AdminPanel";',
  'import { AdminPanel } from "./components/AdminPanel";\nimport { doc, getDoc } from "firebase/firestore";\nimport { db } from "./lib/firebase";\nimport Markdown from "react-markdown";'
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

// State & Load
code = code.replace(
  'const [showAdmin, setShowAdmin] = useState(false);',
  `const [showAdmin, setShowAdmin] = useState(false);
  const [content, setContent] = useState<PortfolioContent | null>(null);

  useEffect(() => {
    async function fetchContent() {
      try {
        const snap = await getDoc(doc(db, "portfolio_content", "main"));
        if (snap.exists()) {
          setContent(snap.data() as PortfolioContent);
        }
      } catch (err) {
        console.error("Erro content", err);
      }
    }
    fetchContent();
  }, []);`
);

// Hero Title
code = code.replace(
  'Engenheiro de Redes & <br />\n                  <span className="italic font-serif text-emerald-500 font-light">Desenvolvedor</span>',
  `{content?.heroTitle || (
                  <>Engenheiro de Redes & <br />
                  <span className="italic font-serif text-emerald-500 font-light">Desenvolvedor</span></>
                )}`
);

// Hero Subtitle
code = code.replace(
  'Transformando tecnologia em soluções digitais de alto impacto.',
  `{content?.heroSubtitle || "Transformando tecnologia em soluções digitais de alto impacto."}`
);

// About text 
code = code.replace(
  'Meu nome é <strong className="text-emerald-400 font-medium">Mateus Procopio Rodrigues da Silva</strong>. Atualmente, estou construindo minha trajetória na área de tecnologia, com maior interesse em <strong className="text-blue-400 font-medium">Infraestrutura, Redes e Desenvolvimento de Sistemas</strong>.',
  `{content?.aboutText ? (
                <div className="prose prose-invert prose-emerald max-w-none prose-p:text-zinc-400 prose-p:font-light">
                  <Markdown>{content.aboutText}</Markdown>
                </div>
              ) : (
                <>Meu nome é <strong className="text-emerald-400 font-medium">Mateus Procopio Rodrigues da Silva</strong>. Atualmente, estou construindo minha trajetória na área de tecnologia, com maior interesse em <strong className="text-blue-400 font-medium">Infraestrutura, Redes e Desenvolvimento de Sistemas</strong>.</>
              )}`
);
code = code.replace(
  '<p className="text-zinc-400 text-lg leading-relaxed mb-10 font-light">\n              Tenho experiência prática e conhecimentos em <strong className="text-emerald-400 font-medium">Servidores Linux, MikroTik e Virtualização com Proxmox</strong>, além de estar constantemente aprimorando minhas habilidades por meio de estudos e projetos. Busco unir desenvolvimento e infraestrutura para criar <strong className="text-blue-400 font-medium">soluções eficientes, funcionais e confiáveis</strong>, sempre evoluindo junto às novas tecnologias.\n            </p>',
  '{!content?.aboutText && (<p className="text-zinc-400 text-lg leading-relaxed mb-10 font-light">\n              Tenho experiência prática e conhecimentos em <strong className="text-emerald-400 font-medium">Servidores Linux, MikroTik e Virtualização com Proxmox</strong>, além de estar constantemente aprimorando minhas habilidades por meio de estudos e projetos. Busco unir desenvolvimento e infraestrutura para criar <strong className="text-blue-400 font-medium">soluções eficientes, funcionais e confiáveis</strong>, sempre evoluindo junto às novas tecnologias.\n            </p>)}'
);

// Education section
code = code.replace(
  '<div className="grid md:grid-cols-3 gap-6 relative z-10">',
  `<div className="grid md:grid-cols-3 gap-6 relative z-10">
          {content?.education && content.education.length > 0 ? (
            content.education.map((edu, idx) => (
              <motion.div 
                key={edu.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ y: -6 }}
                className="group p-10 rounded-[3rem] bg-zinc-900/30 border border-white/5 hover:border-blue-500/30 transition-all relative overflow-hidden hover:shadow-[0_8px_30px_rgba(59,130,246,0.05)] cursor-default block"
              >
                <div className="relative z-10">
                  <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-blue-500 group-hover:text-black transition-all duration-500">
                    <Layers size={32} />
                  </div>
                  <span className="text-blue-500 font-mono text-xs mb-2 block">{edu.course}</span>
                  <h3 className="text-2xl font-bold mb-2">{edu.school}</h3>
                  <p className="text-blue-400 font-medium mb-1 text-sm">{edu.status}</p>
                  <p className="text-zinc-500 leading-relaxed font-light">{edu.description}</p>
                </div>
              </motion.div>
            ))
          ) : (`
);

code = code.replace(
  '          </motion.div>\n        </div>\n      </Section>',
  '          </motion.div>\n          )}\n        </div>\n      </Section>'
);

// Contacts section
code = code.replace(
  'href="mailto:mateus22rodrigues@gmail.com"',
  'href={`mailto:${content?.contacts?.email || "mateus22rodrigues@gmail.com"}`}'
);
code = code.replace(
  'href="https://www.linkedin.com/in/mateus-procopio-2562a82b3/"',
  'href={content?.contacts?.linkedin || "https://www.linkedin.com/in/mateus-procopio-2562a82b3/"}'
);
// replace second occurrence in footer
code = code.replace(
  'href="mailto:mateus22rodrigues@gmail.com"',
  'href={`mailto:${content?.contacts?.email || "mateus22rodrigues@gmail.com"}`}'
);
code = code.replace(
  'href="https://www.linkedin.com/in/mateus-procopio-2562a82b3/"',
  'href={content?.contacts?.linkedin || "https://www.linkedin.com/in/mateus-procopio-2562a82b3/"}'
);

fs.writeFileSync('src/App.tsx', code);

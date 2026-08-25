import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc } from 'firebase/firestore';
import fs from 'fs';
import path from 'path';

const configPath = path.resolve('./firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');

const fallbackProjects = [
  {
    title: "HomeNet Telecom",
    description: "Sistema de gestão desenvolvido para a HomeNet Telecom. Atualmente em fase de desenvolvimento ativo, com foco em otimizar processos internos e o atendimento ao cliente do provedor.",
    image: "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?q=80&w=2000&auto=format&fit=crop",
    technologies: ["React", "Node.js", "TypeScript", "Tailwind CSS"],
    category: "SISTEMA WEB",
    link: "#"
  },
  {
    title: "Dashboard Administrativo",
    description: "Interface administrativa moderna e responsiva para análise de dados em tempo real, gestão de usuários e relatórios automatizados com exportação em PDF e Excel.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2000&auto=format&fit=crop",
    technologies: ["Next.js", "Prisma", "PostgreSQL", "Tremor"],
    category: "DASHBOARD",
    link: "#"
  }
];

async function seed() {
  console.log('Seeding projects...');
  for (const project of fallbackProjects) {
    await addDoc(collection(db, 'portfolio_projects'), project);
    console.log(`Added project: ${project.title}`);
  }
  console.log('Seeding complete!');
  process.exit(0);
}

seed();

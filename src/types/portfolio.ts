export interface EducationItem {
  id: string;
  course: string;
  school: string;
  status: string;
  description: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location?: string;
  description: string;
  technologies?: string[];
}

export interface Project {
  id: string;
  title: string;
  description: string;
  image: string;
  images?: string[];
  category: string;
  technologies: string[];
  link: string;
}

export interface Client {
  id: string;
  name: string;
  logo: string;
  created_at?: string;
}

export interface PortfolioContent {
  id?: string;
  doc_id?: string;
  hero_title: string;
  hero_subtitle: string;
  about_text: string;
  profile_image?: string;
  education: EducationItem[];
  experience?: ExperienceItem[];
  contacts: {
    email: string;
    linkedin: string;
    experience?: ExperienceItem[];
  };
}

export const DEFAULT_EDUCATION: EducationItem[] = [
  {
    id: "1",
    course: "Análise e Desenvolvimento de Sistemas",
    school: "Faculdade Descomplica",
    status: "Graduação • Em andamento",
    description: "Foco em análise e projeto de sistemas, desenvolvimento web full-stack, modelagem de bancos de dados relacionais e boas práticas de software."
  },
  {
    id: "2",
    course: "Redes & Telecomunicações",
    school: "Forum Telecom",
    status: "Capacitação • Em andamento",
    description: "Base prática em fundamentos de redes, roteamento com MikroTik RouterOS e Linux, configuração de equipamentos e conectividade."
  },
  {
    id: "3",
    course: "Zabbix 7 + Grafana",
    school: "Monitoramento de Ativos",
    status: "Curso Técnico • Em andamento",
    description: "Estudo prático de monitoramento de redes e servidores via SNMP, acompanhamento de métricas e criação de dashboards no Grafana."
  },
  {
    id: "4",
    course: "Servidores Linux & Proxmox VE",
    school: "Virtualização & Infraestrutura",
    status: "Curso Técnico • Em andamento",
    description: "Fundamentos práticos em virtualização com Proxmox VE, administração de ambientes Ubuntu Server, containers Docker e firewall pfSense."
  }
];

export const DEFAULT_EXPERIENCE: ExperienceItem[] = [
  {
    id: "exp-1",
    role: "Desenvolvedor Web & Sistemas",
    company: "Projetos Sob Medida & Autônomo",
    period: "2024 — Presente",
    location: "Remoto / Autônomo",
    description: "Desenvolvimento de aplicações web modernas, plataformas institucionais de alta conversão e sistemas de gestão interna integrados a APIs e bancos de dados.",
    technologies: ["React", "TypeScript", "Node.js", "Tailwind CSS", "Supabase", "PostgreSQL"]
  },
  {
    id: "exp-2",
    role: "Desenvolvimento & Modernização Web",
    company: "Uniquebase Software House",
    period: "2024",
    location: "Remoto",
    description: "Atuação no projeto de modernização e reestruturação da interface digital institucional da empresa, com foco em responsividade, arquitetura limpa e experiência do usuário (UX).",
    technologies: ["JavaScript", "HTML5", "CSS3", "Design Responsivo", "UI/UX"]
  },
  {
    id: "exp-3",
    role: "Apoio Técnico em TI & Infraestrutura",
    company: "Infraestrutura & Redes",
    period: "2023 — 2024",
    location: "Goioerê, PR",
    description: "Atividades práticas em suporte operacional, configuração básica de roteadores MikroTik, servidores Linux e rotinas de monitoramento e manutenção de computadores.",
    technologies: ["Linux (Ubuntu)", "MikroTik", "Redes TCP/IP", "Hardware", "Virtualização"]
  }
];

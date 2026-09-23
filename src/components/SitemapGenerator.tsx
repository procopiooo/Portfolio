import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, 
  Copy, 
  Check, 
  Download, 
  ExternalLink, 
  FileCode, 
  Globe, 
  RefreshCw,
  Search,
  Sparkles
} from "lucide-react";
import { supabase } from "../lib/supabase";
import { generateSitemapXml, downloadSitemapFile, defaultSections } from "../utils/sitemap";

interface SitemapGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SitemapGenerator({ isOpen, onClose }: SitemapGeneratorProps) {
  const [domain, setDomain] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [projects, setProjects] = useState<Array<{ title: string; id: string }>>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const currentOrigin = window.location.origin.includes("localhost") || window.location.origin.includes("ais-")
        ? "https://procopiodev.com.br"
        : window.location.origin;
      setDomain(currentOrigin);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchProjects();
    }
  }, [isOpen]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("portfolio_projects")
        .select("id, title")
        .order("created_at", { ascending: false });

      if (!error && data) {
        setProjects(data);
      }
    } catch {
      // Supabase optional
    } finally {
      setLoading(false);
    }
  };

  const projectCustomUrls = projects.map((p) => ({
    loc: `${domain.replace(/\/+$/, '')}/#projetos`,
    priority: 0.8,
    changefreq: "monthly",
    label: `Projeto: ${p.title}`
  }));

  const xmlContent = generateSitemapXml({
    baseUrl: domain || "https://procopiodev.com.br",
    customUrls: projectCustomUrls.length > 0 ? projectCustomUrls.slice(0, 3) : undefined
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(xmlContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleDownload = () => {
    downloadSitemapFile(xmlContent, "sitemap.xml");
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/85 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25 }}
            className="relative w-full max-w-3xl max-h-[90vh] flex flex-col bg-zinc-950/95 border border-cyan-500/20 rounded-2xl sm:rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.15)] overflow-hidden z-10"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 sm:px-8 py-5 border-b border-white/10 bg-zinc-900/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                  <FileCode size={22} />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                    Gerador de Sitemap.xml
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                      SEO Google
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Gera a estrutura XML oficial para indexação prioritária em mecanismos de busca.
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
                aria-label="Fechar"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-5 sm:p-8 space-y-6 overflow-y-auto text-sm">
              {/* Domain Input Field */}
              <div className="space-y-2">
                <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                  <Globe size={14} className="text-cyan-400" />
                  Domínio Base do Portfólio (URL)
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    placeholder="https://seu-dominio.com.br"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-900/80 border border-white/10 focus:border-cyan-500 focus:outline-none text-white font-mono text-xs sm:text-sm"
                  />
                  <button
                    onClick={fetchProjects}
                    title="Recarregar projetos e seções"
                    className="px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 transition-colors flex items-center gap-1.5 shrink-0"
                  >
                    <RefreshCw size={15} className={loading ? "animate-spin text-cyan-400" : ""} />
                    <span className="hidden sm:inline text-xs">Atualizar</span>
                  </button>
                </div>
              </div>

              {/* Sections list summary */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-zinc-900/40 border border-white/5">
                <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 block mb-2">
                  Seções Mapeadas Automaticamente:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  {defaultSections.map((sec) => (
                    <div key={sec.path} className="flex items-center gap-1.5 text-zinc-300">
                      <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                      <span className="truncate">{sec.label}</span>
                      <span className="text-zinc-500 font-mono text-[10px]">({sec.priority})</span>
                    </div>
                  ))}
                  {projects.length > 0 && (
                    <div className="flex items-center gap-1.5 text-cyan-300 col-span-2 sm:col-span-1">
                      <Sparkles size={12} className="shrink-0" />
                      <span>{projects.length} projetos do banco</span>
                    </div>
                  )}
                </div>
              </div>

              {/* XML Code Preview Box */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-zinc-400 flex items-center gap-1.5">
                    <FileCode size={14} className="text-cyan-400" />
                    Conteúdo XML gerado em tempo real:
                  </span>
                  <a
                    href="/sitemap.xml"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1 text-[11px] underline underline-offset-2"
                  >
                    Ver /sitemap.xml público <ExternalLink size={12} />
                  </a>
                </div>

                <div className="relative rounded-xl border border-white/10 bg-black/60 overflow-hidden group">
                  <pre className="p-4 text-[11px] sm:text-xs font-mono text-cyan-200/90 overflow-x-auto max-h-56 scrollbar-thin">
                    <code>{xmlContent}</code>
                  </pre>
                  <div className="absolute top-2 right-2 flex gap-1.5">
                    <button
                      onClick={handleCopy}
                      className="p-2 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 transition-colors flex items-center gap-1 text-xs border border-white/10"
                      title="Copiar código XML"
                    >
                      {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                      <span>{copied ? "Copiado!" : "Copiar"}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Tips for Google Search Console */}
              <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-zinc-300 space-y-1.5">
                <p className="font-semibold text-blue-300 flex items-center gap-1.5">
                  <Search size={14} /> Como enviar ao Google:
                </p>
                <ol className="list-decimal list-inside space-y-1 text-zinc-400 text-[11px] sm:text-xs">
                  <li>Baixe o arquivo <code className="text-cyan-300 font-mono">sitemap.xml</code> pelo botão abaixo (ou use o arquivo já embutido no site).</li>
                  <li>Acesse o <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer" className="text-cyan-400 underline">Google Search Console</a>.</li>
                  <li>No menu lateral esquerdo, clique em <strong>Sitemaps</strong>.</li>
                  <li>No campo "Adicionar novo sitemap", digite: <code className="text-cyan-300 font-mono">sitemap.xml</code> e clique em <strong>Enviar</strong>.</li>
                </ol>
              </div>
            </div>

            {/* Footer Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 sm:px-8 py-4 border-t border-white/10 bg-zinc-900/50">
              <span className="text-[11px] font-mono text-zinc-500 hidden sm:inline">
                Padrão Protocolo Sitemaps 0.9 (Google & Bing)
              </span>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  onClick={handleCopy}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-white/10 hover:border-cyan-500/40 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 transition-all flex items-center justify-center gap-2 text-xs font-semibold"
                >
                  {copied ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
                  {copied ? "Copiado para Área de Transferência" : "Copiar XML"}
                </button>

                <button
                  onClick={handleDownload}
                  className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] flex items-center justify-center gap-2 text-xs"
                >
                  {downloaded ? <Check size={15} /> : <Download size={15} />}
                  {downloaded ? "Arquivo Baixado!" : "Baixar sitemap.xml"}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

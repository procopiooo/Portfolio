export interface SitemapItem {
  path: string;
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority: number;
  label: string;
}

export const defaultSections: SitemapItem[] = [
  { path: '', label: 'Início (Hero)', changefreq: 'weekly', priority: 1.0 },
  { path: '#sobre', label: 'Sobre Mim', changefreq: 'monthly', priority: 0.8 },
  { path: '#formacao', label: 'Formação Acadêmica', changefreq: 'monthly', priority: 0.8 },
  { path: '#projetos', label: 'Projetos Recentes', changefreq: 'weekly', priority: 0.9 },
  { path: '#contato', label: 'Contato & Redes', changefreq: 'monthly', priority: 0.7 },
];

export interface GenerateSitemapOptions {
  baseUrl: string;
  sections?: SitemapItem[];
  customUrls?: Array<{ loc: string; priority: number; changefreq: string; label?: string }>;
}

export function generateSitemapXml(options: GenerateSitemapOptions): string {
  const cleanBase = options.baseUrl.trim().replace(/\/+$/, '');
  const today = new Date().toISOString().split('T')[0];
  const items = options.sections || defaultSections;

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

  // Standard sections
  for (const item of items) {
    const loc = item.path ? `${cleanBase}/${item.path}` : `${cleanBase}/`;
    xml += `  <!-- ${item.label} -->\n`;
    xml += `  <url>\n`;
    xml += `    <loc>${loc}</loc>\n`;
    xml += `    <lastmod>${today}</lastmod>\n`;
    xml += `    <changefreq>${item.changefreq}</changefreq>\n`;
    xml += `    <priority>${item.priority.toFixed(1)}</priority>\n`;
    xml += `  </url>\n`;
  }

  // Any custom or project urls
  if (options.customUrls && options.customUrls.length > 0) {
    for (const custom of options.customUrls) {
      xml += `  <url>\n`;
      xml += `    <loc>${custom.loc}</loc>\n`;
      xml += `    <lastmod>${today}</lastmod>\n`;
      xml += `    <changefreq>${custom.changefreq}</changefreq>\n`;
      xml += `    <priority>${custom.priority.toFixed(1)}</priority>\n`;
      xml += `  </url>\n`;
    }
  }

  xml += `</urlset>\n`;
  return xml;
}

export function downloadSitemapFile(xmlContent: string, filename = 'sitemap.xml'): void {
  const blob = new Blob([xmlContent], { type: 'application/xml;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

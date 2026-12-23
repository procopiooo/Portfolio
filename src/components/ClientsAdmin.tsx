import React, { useEffect, useRef, useState } from 'react';
import { Check, Edit2, Handshake, Trash2, Upload, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Client } from '../types/portfolio';

/**
 * Aba "Clientes" do painel /admin: cadastra nome e logo de cada cliente na tabela
 * `clients` do Supabase. A logo vai para o bucket público "portfolio" (pasta clients/).
 */
export function ClientsAdmin({
  onSuccess,
  onError,
}: {
  onSuccess: (msg: string) => void;
  onError: (msg: string | null) => void;
}) {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [tableMissing, setTableMissing] = useState(false);
  const [tableError, setTableError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string>('');
  const [name, setName] = useState('');
  const [logo, setLogo] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const fetchClients = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('clients').select('*').order('created_at', { ascending: true });
    if (error) {
      if (error.code === 'PGRST205' || error.code === '42P01' || error.code === '42501') {
        setTableMissing(true);
        setTableError(`${error.code}: ${error.message}`);
      } else {
        onError('Erro ao carregar clientes: ' + error.message);
      }
      setClients([]);
    } else {
      setTableMissing(false);
      setTableError('');
      setClients((data as Client[]) || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchClients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetForm = () => {
    setEditingId('');
    setName('');
    setLogo('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    onError(null);
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const filePath = `clients/${Date.now()}_${safeName}`;
      const { error } = await supabase.storage.from('portfolio').upload(filePath, file);
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from('portfolio').getPublicUrl(filePath);
      setLogo(publicUrl);
      onSuccess('Logo enviada! Agora é só salvar o cliente.');
    } catch (err) {
      console.error(err);
      onError("Erro ao enviar a logo. Confira se o bucket 'portfolio' do Storage está público.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      onError('Informe o nome do cliente.');
      return;
    }
    setSaving(true);
    onError(null);
    try {
      const payload = { name: name.trim(), logo: logo.trim() };
      if (editingId) {
        const { error } = await supabase.from('clients').update(payload).eq('id', editingId);
        if (error) throw error;
        onSuccess('Cliente atualizado!');
      } else {
        const { error } = await supabase.from('clients').insert([payload]);
        if (error) throw error;
        onSuccess('Cliente cadastrado! Ele já aparece como um novo ponto no caminho.');
      }
      resetForm();
      fetchClients();
    } catch (err) {
      onError('Erro ao salvar cliente: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (client: Client) => {
    setEditingId(client.id);
    setName(client.name);
    setLogo(client.logo || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (client: Client) => {
    if (!confirm(`Remover "${client.name}" da lista de clientes?`)) return;
    const { error } = await supabase.from('clients').delete().eq('id', client.id);
    if (error) {
      onError('Erro ao remover: ' + error.message);
      return;
    }
    if (editingId === client.id) resetForm();
    onSuccess('Cliente removido.');
    fetchClients();
  };

  if (tableMissing) {
    return (
      <div className="bg-[#0c1018] p-6 sm:p-8 rounded-3xl border border-amber-400/30 shadow-xl">
        <h3 className="font-display text-lg sm:text-xl font-bold mb-3 text-white flex items-center gap-2">
          <AlertCircle size={20} className="text-amber-300" /> Falta criar a tabela de clientes
        </h3>
        <p className="text-sm text-zinc-300 leading-relaxed mb-2">
          No Supabase, abra <strong>SQL Editor → New query</strong>, cole o conteúdo do arquivo{' '}
          <code className="font-mono text-[#52c4b6]">supabase/migrations/20261223_clients.sql</code> do repositório e clique em <strong>Run</strong>.
        </p>
        <p className="text-sm text-zinc-400 leading-relaxed mb-4">
          Se você já rodou o SQL, rode também estas linhas no mesmo SQL Editor para liberar a tabela na API e atualizar o cache:
        </p>
        <pre className="mb-4 overflow-x-auto rounded-xl border border-white/10 bg-[#080b11] p-4 font-mono text-xs text-[#52c4b6]">{`grant select on public.clients to anon, authenticated;
grant insert, update, delete on public.clients to authenticated;
notify pgrst, 'reload schema';`}</pre>
        <p className="text-sm text-zinc-400 leading-relaxed mb-4">Confira também se rodou no mesmo projeto do Supabase que o site usa. Depois clique em "Verificar de novo".</p>
        {tableError && (
          <p className="mb-6 font-mono text-xs text-zinc-500 break-all">Resposta do Supabase: {tableError}</p>
        )}
        <button
          type="button"
          onClick={fetchClients}
          className="min-h-11 px-5 py-3 bg-white/[0.05] hover:bg-white/[0.1] text-zinc-200 font-semibold rounded-xl border border-white/10 transition-colors"
        >
          Verificar de novo
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={handleSubmit} className="bg-[#0c1018] p-6 sm:p-8 rounded-3xl border border-white/10 shadow-xl">
        <div className="flex items-center justify-between gap-4 mb-6">
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#f4f7f6] flex items-center gap-2.5">
            <Handshake size={20} className="text-[#52c4b6]" />
            <span>{editingId ? 'Editar Cliente' : 'Cadastrar Cliente'}</span>
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-zinc-400 hover:text-white px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/10 transition-colors"
            >
              Cancelar Edição
            </button>
          )}
        </div>

        <div className="grid md:grid-cols-[1fr_auto] gap-6 items-start">
          <div className="flex flex-col gap-5 min-w-0">
            <div>
              <label htmlFor="client-name" className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">Nome do cliente</label>
              <input
                id="client-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors"
                placeholder="Ex.: Uniquebase Software House"
                required
              />
            </div>
            <div>
              <label htmlFor="client-logo" className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">Logo</label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  id="client-logo"
                  type="url"
                  value={logo}
                  onChange={(e) => setLogo(e.target.value)}
                  className="flex-1 min-w-0 bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors"
                  placeholder="Cole a URL da logo ou envie um arquivo"
                />
                <input type="file" accept="image/*" onChange={handleLogoUpload} ref={fileRef} className="hidden" id="client-logo-upload" />
                <label
                  htmlFor="client-logo-upload"
                  className="cursor-pointer min-h-11 px-5 py-3 bg-[#121824] hover:bg-[#182030] border border-white/15 text-white rounded-xl transition-colors flex items-center justify-center gap-2 font-semibold text-xs sm:text-sm whitespace-nowrap"
                >
                  {uploading ? <div className="w-4 h-4 border-2 border-[#2ca596] border-t-transparent rounded-full animate-spin" /> : <Upload size={16} />}
                  {uploading ? 'Enviando...' : 'Enviar Logo'}
                </label>
              </div>
              <p className="mt-2 text-xs text-zinc-500">Dica: PNG ou SVG com fundo transparente fica melhor no site escuro.</p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">Prévia</span>
            <div className="h-24 w-24 rounded-2xl border border-white/10 bg-[#080b11] flex items-center justify-center overflow-hidden">
              {logo ? (
                <img src={logo} alt="Prévia da logo" className="h-full w-full object-contain p-3" referrerPolicy="no-referrer" />
              ) : (
                <span className="text-xs text-zinc-600 px-2 text-center">Sem logo</span>
              )}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="mt-8 w-full bg-[#2ca596] hover:bg-[#52c4b6] text-[#080b11] font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-[0.98] disabled:opacity-50"
        >
          {saving ? <div className="w-4 h-4 border-2 border-[#080b11] border-t-transparent rounded-full animate-spin" /> : <Check size={18} />}
          <span>{saving ? 'Salvando...' : editingId ? 'Salvar Alterações' : 'Adicionar Cliente'}</span>
        </button>
      </form>

      <div className="bg-[#0c1018] p-6 sm:p-8 rounded-3xl border border-white/10 shadow-xl">
        <h3 className="font-display text-lg sm:text-xl font-bold mb-2 text-white">Clientes Cadastrados ({clients.length})</h3>
        <p className="text-xs text-zinc-500 mb-6">Aparecem no site na ordem de cadastro: o mais recente é o último ponto do caminho.</p>
        {loading ? (
          <div className="flex justify-center py-10">
            <div className="w-6 h-6 border-2 border-[#2ca596] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : clients.length === 0 ? (
          <p className="text-zinc-500 text-center py-12 bg-[#080b11] rounded-2xl border border-white/5">Nenhum cliente cadastrado ainda.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {clients.map((client, i) => (
              <li key={client.id} className="flex items-center gap-4 bg-[#080b11] p-4 rounded-2xl border border-white/10 hover:border-white/20 transition-colors">
                <span className="font-mono text-xs text-zinc-500 tabular-nums w-6 text-right">{String(i + 1).padStart(2, '0')}</span>
                <div className="h-14 w-14 shrink-0 rounded-xl border border-white/10 bg-[#0c1018] flex items-center justify-center overflow-hidden">
                  {client.logo ? (
                    <img src={client.logo} alt={client.name} className="h-full w-full object-contain p-2" referrerPolicy="no-referrer" />
                  ) : (
                    <Handshake size={18} className="text-zinc-600" />
                  )}
                </div>
                <span className="flex-1 min-w-0 font-semibold text-sm text-[#f4f7f6] truncate">{client.name}</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => handleEdit(client)} className="p-3 bg-[#2ca596]/10 text-[#52c4b6] rounded-xl hover:bg-[#2ca596]/20 transition-colors" title="Editar" aria-label={`Editar ${client.name}`}><Edit2 size={16} /></button>
                  <button type="button" onClick={() => handleDelete(client)} className="p-3 bg-red-500/10 text-red-400 rounded-xl hover:bg-red-500/20 transition-colors" title="Remover" aria-label={`Remover ${client.name}`}><Trash2 size={16} /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

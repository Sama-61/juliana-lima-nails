import React, { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Check, X, RotateCcw } from 'lucide-react';
import {
  DEFAULT_SERVICES,
  SERVICE_CATEGORIES,
  PRICING_TYPES,
  formatServicePriceLabel,
} from '../../lib/format';

export function ServiceCatalogManager({ services = [], onSaveServices }) {
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({
    name: '',
    category: 'Esmaltação',
    price: '',
    pricingType: 'fixed',
    duration: '60',
    note: '',
  });

  const [adding, setAdding] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    category: 'Esmaltação',
    price: '',
    pricingType: 'fixed',
    duration: '60',
    note: '',
  });
  const [error, setError] = useState('');

  const grouped = useMemo(() => {
    const order = [...SERVICE_CATEGORIES];
    const map = new Map();
    services.forEach((svc) => {
      const cat = svc.category || 'Outros';
      if (!order.includes(cat)) order.push(cat);
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat).push(svc);
    });
    return order
      .filter((cat) => map.has(cat))
      .map((cat) => ({ category: cat, items: map.get(cat) }));
  }, [services]);

  function parsePrice(raw, pricingType) {
    if (pricingType === 'custom') return 0;
    const num = Number(String(raw).replace(',', '.').trim());
    return Number.isFinite(num) && num >= 0 ? num : null;
  }

  function startEdit(svc) {
    setAdding(false);
    setError('');
    setEditingId(svc.id);
    setDraft({
      name: svc.name || '',
      category: svc.category || 'Outros',
      price: svc.pricingType === 'custom' ? '' : String(svc.price ?? '').replace('.', ','),
      pricingType: svc.pricingType || 'fixed',
      duration: String(svc.duration || 60),
      note: svc.note || '',
    });
  }

  function commitEdit(svc) {
    const cleanName = draft.name.trim();
    const price = parsePrice(draft.price, draft.pricingType);
    const duration = Math.max(5, Number(draft.duration) || 60);

    if (!cleanName) {
      setError('Informe o nome do serviço.');
      return;
    }
    if (price === null) {
      setError('Informe um valor numérico válido.');
      return;
    }

    const updated = {
      ...svc,
      name: cleanName,
      category: draft.category,
      price,
      pricingType: draft.pricingType,
      duration,
      note: draft.note.trim(),
    };
    const next = services.map((item) => (item.id === svc.id ? updated : item));
    onSaveServices(next, `${cleanName} · ${formatServicePriceLabel(updated)}`);
    setEditingId(null);
    setError('');
  }

  function handleAdd(e) {
    e.preventDefault();
    const cleanName = newItem.name.trim();
    const price = parsePrice(newItem.price, newItem.pricingType);
    const duration = Math.max(5, Number(newItem.duration) || 60);

    if (!cleanName) {
      setError('Informe o nome do novo serviço.');
      return;
    }
    if (price === null) {
      setError('Informe um valor numérico válido.');
      return;
    }

    const created = {
      id: `svc-${Date.now()}`,
      name: cleanName,
      category: newItem.category,
      price,
      pricingType: newItem.pricingType,
      duration,
      note: newItem.note.trim(),
    };
    onSaveServices([...services, created], `Serviço adicionado: ${cleanName}`);
    setNewItem({
      name: '',
      category: 'Esmaltação',
      price: '',
      pricingType: 'fixed',
      duration: '60',
      note: '',
    });
    setAdding(false);
    setError('');
  }

  function handleRemove(svc) {
    const next = services.filter((item) => item.id !== svc.id);
    onSaveServices(next, `Serviço removido: ${svc.name}`);
    if (editingId === svc.id) setEditingId(null);
  }

  function handleResetDefault() {
    onSaveServices(DEFAULT_SERVICES, 'Tabela oficial Juliana Lima restaurada');
    setEditingId(null);
    setAdding(false);
    setError('');
  }

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p role="alert" className="text-[13px] text-atrasado bg-atrasado-container px-3.5 py-2.5 rounded-md">
          {error}
        </p>
      )}

      <div className="rounded-lg bg-surface-container hairline-card divide-y divide-outline shadow-sm overflow-hidden">
        {grouped.length === 0 ? (
          <p className="p-5 text-[14px] text-on-surface-variant text-center">
            Nenhum serviço cadastrado. Adicione abaixo ou restaure a tabela padrão.
          </p>
        ) : (
          grouped.map((group) => (
            <React.Fragment key={group.category}>
              <div className="px-4 py-2 bg-surface-low">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  {group.category}
                </span>
              </div>

              {group.items.map((svc) => {
                const isEditing = editingId === svc.id;
                if (isEditing) {
                  return (
                    <div key={svc.id} className="p-4 bg-surface-low flex flex-col gap-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div className="flex flex-col gap-1">
                          <label htmlFor={`ed-name-${svc.id}`} className="text-[12px] font-semibold text-on-surface-variant">
                            Nome do serviço
                          </label>
                          <input
                            id={`ed-name-${svc.id}`}
                            type="text"
                            value={draft.name}
                            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                            className="w-full h-10 px-3 rounded-md bg-surface-container border border-outline text-on-surface text-[14px]"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label htmlFor={`ed-cat-${svc.id}`} className="text-[12px] font-semibold text-on-surface-variant">
                            Grupo
                          </label>
                          <select
                            id={`ed-cat-${svc.id}`}
                            value={draft.category}
                            onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
                            className="w-full h-10 px-3 rounded-md bg-surface-container border border-outline text-on-surface text-[14px]"
                          >
                            {SERVICE_CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="flex flex-col gap-1">
                          <label htmlFor={`ed-type-${svc.id}`} className="text-[12px] font-semibold text-on-surface-variant">
                            Cobrança
                          </label>
                          <select
                            id={`ed-type-${svc.id}`}
                            value={draft.pricingType}
                            onChange={(e) => setDraft((d) => ({ ...d, pricingType: e.target.value }))}
                            className="w-full h-10 px-2.5 rounded-md bg-surface-container border border-outline text-on-surface text-[13px]"
                          >
                            {PRICING_TYPES.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex flex-col gap-1">
                          <label htmlFor={`ed-price-${svc.id}`} className="text-[12px] font-semibold text-on-surface-variant">
                            Valor (R$)
                          </label>
                          <input
                            id={`ed-price-${svc.id}`}
                            type="text"
                            inputMode="decimal"
                            disabled={draft.pricingType === 'custom'}
                            value={draft.pricingType === 'custom' ? 'Consulta' : draft.price}
                            onChange={(e) => setDraft((d) => ({ ...d, price: e.target.value }))}
                            className="w-full h-10 px-3 rounded-md bg-surface-container border border-outline text-on-surface font-semibold tabular-nums text-[14px] disabled:opacity-60"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label htmlFor={`ed-dur-${svc.id}`} className="text-[12px] font-semibold text-on-surface-variant">
                            Minutos
                          </label>
                          <input
                            id={`ed-dur-${svc.id}`}
                            type="number"
                            min={5}
                            step={5}
                            inputMode="numeric"
                            value={draft.duration}
                            onChange={(e) => setDraft((d) => ({ ...d, duration: e.target.value }))}
                            className="w-full h-10 px-3 rounded-md bg-surface-container border border-outline text-on-surface tabular-nums text-[14px]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label htmlFor={`ed-note-${svc.id}`} className="text-[12px] font-semibold text-on-surface-variant">
                          Regra ou observação (opcional)
                        </label>
                        <input
                          id={`ed-note-${svc.id}`}
                          type="text"
                          value={draft.note}
                          onChange={(e) => setDraft((d) => ({ ...d, note: e.target.value }))}
                          placeholder="Ex.: Passando 20 dias volta valor total de aplicação"
                          className="w-full h-10 px-3 rounded-md bg-surface-container border border-outline text-on-surface text-[13px]"
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            setError('');
                          }}
                          className="h-9 px-3.5 rounded-md bg-surface-container border border-outline text-on-surface-variant text-[13px] font-semibold inline-flex items-center gap-1"
                        >
                          <X className="w-4 h-4" aria-hidden="true" />
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={() => commitEdit(svc)}
                          className="h-9 px-4 rounded-md bg-primary text-on-primary text-[13px] font-semibold inline-flex items-center gap-1"
                        >
                          <Check className="w-4 h-4" aria-hidden="true" />
                          Salvar
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={svc.id} className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex flex-col gap-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[15px] font-semibold text-on-surface">{svc.name}</p>
                        {svc.pricingType === 'custom' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-pendente-container text-pendente text-[11px] font-semibold">
                            Sob consulta
                          </span>
                        )}
                        {svc.pricingType === 'per_nail' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-framboesa-tint text-on-framboesa-tint text-[11px] font-semibold">
                            Por unha
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] font-medium text-on-surface-variant tabular-nums">
                        {formatServicePriceLabel(svc)} · {svc.duration || 60} min
                      </p>
                      {svc.note && svc.pricingType !== 'custom' && (
                        <p className="text-[11px] text-on-surface-variant italic mt-0.5">
                          {svc.note}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(svc)}
                        aria-label={`Editar ${svc.name}`}
                        title="Editar"
                        className="w-10 h-10 inline-flex items-center justify-center rounded-md bg-surface-low text-on-surface-variant hover:text-on-surface transition-colors"
                      >
                        <Pencil className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemove(svc)}
                        aria-label={`Remover ${svc.name}`}
                        title="Remover"
                        className="w-10 h-10 inline-flex items-center justify-center rounded-md bg-surface-low text-on-surface-variant hover:text-atrasado hover:bg-atrasado-container transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </React.Fragment>
          ))
        )}

        {/* Rodapé do Card (Stitch) */}
        <div className="p-4 bg-surface-container flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setError('');
              setAdding((v) => !v);
            }}
            className="h-10 px-4 rounded-md bg-framboesa-tint text-on-framboesa-tint text-[13px] font-semibold inline-flex items-center gap-1.5 hover:opacity-90"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Adicionar serviço
          </button>

          <button
            type="button"
            onClick={handleResetDefault}
            className="h-10 px-3 rounded-md text-on-surface-variant hover:text-on-surface text-[12px] font-semibold inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Restaurar padrão
          </button>
        </div>
      </div>

      {adding && (
        <form
          onSubmit={handleAdd}
          className="rounded-lg bg-surface-container hairline-card p-4 shadow-sm flex flex-col gap-3"
        >
          <p className="text-[14px] font-semibold text-on-surface">Adicionar novo serviço</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              placeholder="Nome (ex.: Banho de gel)"
              value={newItem.name}
              onChange={(e) => setNewItem((d) => ({ ...d, name: e.target.value }))}
              className="w-full h-10 px-3 rounded-md bg-surface-low border border-outline text-on-surface text-[14px]"
            />
            <select
              value={newItem.category}
              onChange={(e) => setNewItem((d) => ({ ...d, category: e.target.value }))}
              className="w-full h-10 px-3 rounded-md bg-surface-low border border-outline text-on-surface text-[14px]"
            >
              {SERVICE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <select
              value={newItem.pricingType}
              onChange={(e) => setNewItem((d) => ({ ...d, pricingType: e.target.value }))}
              className="w-full h-10 px-2.5 rounded-md bg-surface-low border border-outline text-on-surface text-[13px]"
            >
              {PRICING_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>

            <input
              type="text"
              inputMode="decimal"
              disabled={newItem.pricingType === 'custom'}
              placeholder="Valor (R$)"
              value={newItem.pricingType === 'custom' ? 'Consulta' : newItem.price}
              onChange={(e) => setNewItem((d) => ({ ...d, price: e.target.value }))}
              className="w-full h-10 px-3 rounded-md bg-surface-low border border-outline text-on-surface tabular-nums text-[14px] disabled:opacity-60"
            />

            <input
              type="number"
              min={5}
              step={5}
              inputMode="numeric"
              placeholder="Minutos"
              value={newItem.duration}
              onChange={(e) => setNewItem((d) => ({ ...d, duration: e.target.value }))}
              className="w-full h-10 px-3 rounded-md bg-surface-low border border-outline text-on-surface tabular-nums text-[14px]"
            />
          </div>

          <input
            type="text"
            placeholder="Observação ou regra (opcional)"
            value={newItem.note}
            onChange={(e) => setNewItem((d) => ({ ...d, note: e.target.value }))}
            className="w-full h-10 px-3 rounded-md bg-surface-low border border-outline text-on-surface text-[13px]"
          />

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setAdding(false);
                setError('');
              }}
              className="h-9 px-3.5 rounded-md bg-surface-low text-on-surface-variant text-[13px] font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-md bg-primary text-on-primary text-[13px] font-semibold"
            >
              Salvar serviço
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

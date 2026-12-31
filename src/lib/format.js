export const PAYMENT_METHODS = [
  { id: 'pix', label: 'Pix', shortLabel: 'Pix', barClass: 'bg-pix-bar' },
  { id: 'credit', label: 'Crédito', shortLabel: 'Crédito', barClass: 'bg-credito-bar' },
  { id: 'debit', label: 'Débito', shortLabel: 'Débito', barClass: 'bg-debito-bar' },
  { id: 'cash', label: 'Dinheiro', shortLabel: 'Dinheiro', barClass: 'bg-dinheiro-bar' },
];

export const SERVICE_CATEGORIES = [
  'Esmaltação',
  'Alongamento em gel',
  'Manutenção',
  'Reconstrução',
  'Remoção e Pés',
  'Outros',
];

export const PRICING_TYPES = [
  { id: 'fixed', label: 'Valor fixo' },
  { id: 'per_nail', label: 'Por unha' },
  { id: 'custom', label: 'Sob consulta' },
];

export const DEFAULT_SERVICES = [
  {
    id: 'esmaltacao-unica',
    category: 'Esmaltação',
    name: 'Esmaltação cor única',
    price: 90,
    pricingType: 'fixed',
    duration: 60,
    note: '',
  },
  {
    id: 'esmaltacao-nail-arte',
    category: 'Esmaltação',
    name: 'Esmaltação com NAIL arte',
    price: 100,
    pricingType: 'fixed',
    duration: 75,
    note: '',
  },
  {
    id: 'nail-arte-elaborada',
    category: 'Esmaltação',
    name: 'NAIL arte mais elaboradas',
    price: 0,
    pricingType: 'custom',
    duration: 90,
    note: 'Consultar valores',
  },
  {
    id: 'alongamento-nude',
    category: 'Alongamento em gel',
    name: 'Alongamento em gel cor nude',
    price: 130,
    pricingType: 'fixed',
    duration: 120,
    note: '',
  },
  {
    id: 'alongamento-branco',
    category: 'Alongamento em gel',
    name: 'Alongamento em gel cor branco',
    price: 140,
    pricingType: 'fixed',
    duration: 120,
    note: '',
  },
  {
    id: 'alongamento-esmaltacao',
    category: 'Alongamento em gel',
    name: 'Alongamento em gel + esmaltação',
    price: 160,
    pricingType: 'fixed',
    duration: 135,
    note: '',
  },
  {
    id: 'alongamento-encapsulado',
    category: 'Alongamento em gel',
    name: 'Alongamento em gel encapsulado',
    price: 200,
    pricingType: 'fixed',
    duration: 150,
    note: '',
  },
  {
    id: 'alongamento-baby-boomer',
    category: 'Alongamento em gel',
    name: 'Alongamento em gel baby boomer',
    price: 210,
    pricingType: 'fixed',
    duration: 150,
    note: '',
  },
  {
    id: 'manutencao-20-dias',
    category: 'Manutenção',
    name: 'Manutenção até 20 dias',
    price: 90,
    pricingType: 'fixed',
    duration: 90,
    note: 'Passando 20 dias volta valor total de aplicação',
  },
  {
    id: 'reconstrucao-poligel',
    category: 'Reconstrução',
    name: 'Reconstrução de ponta com Poligel',
    price: 10,
    pricingType: 'per_nail',
    duration: 20,
    note: '',
  },
  {
    id: 'reconstrucao-quebrada',
    category: 'Reconstrução',
    name: 'Reconstrução de unha em gel de alongamento quebrada',
    price: 10,
    pricingType: 'per_nail',
    duration: 20,
    note: '',
  },
  {
    id: 'remocao',
    category: 'Remoção e Pés',
    name: 'Remoção',
    price: 50,
    pricingType: 'fixed',
    duration: 45,
    note: '',
  },
  {
    id: 'pe-gel',
    category: 'Remoção e Pés',
    name: 'Pé em esmaltação em gel',
    price: 60,
    pricingType: 'fixed',
    duration: 50,
    note: '',
  },
];

export function formatBRL(value, privacyMode = false) {
  if (privacyMode) return 'R$ ••••';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(value) || 0);
}

export function formatServicePriceLabel(svc) {
  if (!svc) return '';
  if (svc.pricingType === 'custom') return 'Consultar valores';
  if (svc.pricingType === 'per_nail') return `${formatBRL(svc.price)} por unha`;
  return formatBRL(svc.price);
}

export function formatServiceChipPrice(svc) {
  if (!svc) return '';
  if (svc.pricingType === 'custom') return 'Sob consulta';
  const compact = formatBRL(svc.price).replace(',00', '');
  if (svc.pricingType === 'per_nail') return `${compact}/unha`;
  return compact;
}

export function todayISO() {
  const d = new Date();
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 10);
}

export function addDaysISO(baseIso, days) {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function formatDateShort(iso) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(dt);
}

export function formatDateGroupLabel(iso) {
  const today = todayISO();
  const yesterday = addDaysISO(today, -1);
  if (iso === today) return 'HOJE';
  if (iso === yesterday) return 'ONTEM';
  if (!iso || iso === 'Pendente de entrada') return 'PENDENTE DE ENTRADA';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
  })
    .format(dt)
    .toUpperCase();
}

export function formatWeekdayShort(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const raw = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
    .format(dt)
    .replace('.', '');
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function getPaymentLabel(methodId) {
  return PAYMENT_METHODS.find((m) => m.id === methodId)?.label || 'A receber';
}

export function buildWhatsAppLink(phone, message) {
  const digits = String(phone || '').replace(/\D/g, '');
  const full = digits.length >= 10 && !digits.startsWith('55') ? `55${digits}` : digits;
  const encoded = encodeURIComponent(message);
  return full ? `https://wa.me/${full}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export function exportTransactionsCSV(records) {
  const headers = [
    'Cliente',
    'Serviços',
    'Data Atendimento',
    'Horário',
    'Status Pagamento',
    'Forma Pagamento',
    'Data Recebimento',
    'Vencimento',
    'Valor (R$)',
  ];

  const rows = records.map((r) => [
    `"${(r.clientName || '').replace(/"/g, '""')}"`,
    `"${(r.services || []).join(', ').replace(/"/g, '""')}"`,
    r.serviceDate || '',
    r.time || '',
    r.paymentStatus === 'paid' ? 'Pago' : 'A receber',
    r.paymentStatus === 'paid' ? getPaymentLabel(r.paymentMethod) : 'Pendente',
    r.paidDate || '',
    r.dueDate || '',
    (Number(r.amount) || 0).toFixed(2).replace('.', ','),
  ]);

  const csv = '\uFEFF' + [headers.join(';'), ...rows.map((row) => row.join(';'))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `juliana-lima-caixa-${todayISO()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function timeToMinutes(timeStr) {
  const [h, m] = String(timeStr || '00:00').split(':').map(Number);
  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
}

export function minutesToTime(totalMinutes) {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const h = String(Math.floor(normalized / 60)).padStart(2, '0');
  const m = String(normalized % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export function getAppointmentInterval(apt) {
  const start = timeToMinutes(apt.time);
  const duration = Math.max(5, Number(apt.duration) || 60);
  const end = start + duration;
  return {
    start,
    end,
    endTime: minutesToTime(end),
  };
}

export function hasTimeConflict(a, b) {
  if (!a?.date || !b?.date || a.date !== b.date) return false;
  if (!a?.time || !b?.time) return false;
  const intA = getAppointmentInterval(a);
  const intB = getAppointmentInterval(b);
  return intA.start < intB.end && intB.start < intA.end;
}

import React, { useState, useEffect, useMemo } from 'react';
import { Minus, Plus, Info, CalendarPlus, AlertTriangle } from 'lucide-react';
import { Sheet } from '../ui/Sheet';
import { SegmentedControl } from '../ui/SegmentedControl';
import {
  PAYMENT_METHODS,
  todayISO,
  addDaysISO,
  formatServiceChipPrice,
  formatBRL,
  getAppointmentInterval,
  hasTimeConflict,
} from '../../lib/format';
import { exportAppointmentToAppleCalendar } from '../../lib/calendar';

export function AppointmentSheet({
  open,
  mode = 'appointment',
  initialDate,
  editingItem,
  servicesCatalog,
  existingAppointments = [],
  onClose,
  onSaveAppointment,
  onSaveTransaction,
}) {
  const today = todayISO();
  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState(initialDate || today);
  const [time, setTime] = useState('10:00');
  const [selectedMap, setSelectedMap] = useState({});
  const [amount, setAmount] = useState('');
  const [duration, setDuration] = useState(60);
  const [notes, setNotes] = useState('');
  const [addToCalendar, setAddToCalendar] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState('paid');
  const [paymentMethod, setPaymentMethod] = useState('pix');
  const [paidDate, setPaidDate] = useState(today);
  const [dueDate, setDueDate] = useState(today);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setAddToCalendar(false);

    if (editingItem) {
      setClientName(editingItem.clientName || '');
      setPhone(editingItem.phone || '');
      setDate(editingItem.date || today);
      setTime(editingItem.time || '10:00');
      const map = {};
      (editingItem.services || []).forEach((label) => {
        const matchQty = label.match(/^(.*)\s\((\d+)x\)$/);
        const baseName = matchQty ? matchQty[1] : label;
        const qty = matchQty ? Number(matchQty[2]) : 1;
        const found = servicesCatalog.find((s) => s.name === baseName);
        if (found) map[found.id] = qty;
      });
      setSelectedMap(map);
      setAmount(String(editingItem.amount ?? ''));
      setDuration(editingItem.duration || 60);
      setNotes(editingItem.notes || '');
    } else {
      setClientName('');
      setPhone('');
      setDate(initialDate || today);
      setTime('10:00');
      setSelectedMap({});
      setAmount('');
      setDuration(60);
      setNotes('');
      setPaymentStatus('paid');
      setPaymentMethod('pix');
      setPaidDate(today);
      setDueDate(today);
    }
  }, [open, editingItem, initialDate, today, servicesCatalog]);

  function recalculateFromMap(nextMap) {
    let total = 0;
    let mins = 0;
    let hasFixedOrNail = false;
    Object.entries(nextMap).forEach(([id, qty]) => {
      const svc = servicesCatalog.find((s) => s.id === id);
      if (!svc) return;
      if (svc.pricingType === 'per_nail') {
        total += (Number(svc.price) || 0) * qty;
        mins += (svc.duration || 20) * Math.min(qty, 4);
        hasFixedOrNail = true;
      } else if (svc.pricingType !== 'custom') {
        total += Number(svc.price) || 0;
        mins += svc.duration || 60;
        hasFixedOrNail = true;
      } else {
        mins += svc.duration || 90;
      }
    });
    if (hasFixedOrNail) setAmount(String(total));
    if (mins > 0) setDuration(mins);
  }

  function toggleService(svc) {
    const next = { ...selectedMap };
    if (next[svc.id]) {
      delete next[svc.id];
    } else {
      next[svc.id] = 1;
    }
    setSelectedMap(next);
    recalculateFromMap(next);
  }

  function updateNailQty(svcId, delta) {
    const current = selectedMap[svcId] || 1;
    const nextQty = Math.max(1, Math.min(10, current + delta));
    const next = { ...selectedMap, [svcId]: nextQty };
    setSelectedMap(next);
    recalculateFromMap(next);
  }

  const selectedList = useMemo(
    () => servicesCatalog.filter((s) => Boolean(selectedMap[s.id])),
    [servicesCatalog, selectedMap]
  );

  const hasCustomQuote = selectedList.some((s) => s.pricingType === 'custom');
  const activeNotes = selectedList.filter((s) => s.note && s.pricingType !== 'custom');
  const perNailSelected = selectedList.filter((s) => s.pricingType === 'per_nail');

  const conflictingAppointments = useMemo(() => {
    if (mode !== 'appointment' || !date || !time) return [];
    const candidate = { date, time, duration };
    return existingAppointments.filter(
      (apt) => apt.id !== editingItem?.id && hasTimeConflict(candidate, apt)
    );
  }, [mode, date, time, duration, existingAppointments, editingItem]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!clientName.trim()) {
      setError('Informe o nome da cliente.');
      return;
    }
    const numericAmount = Number(String(amount).replace(',', '.'));
    if (!numericAmount || numericAmount <= 0) {
      setError(
        hasCustomQuote
          ? 'Digite o valor combinado para o serviço sob consulta.'
          : 'Informe um valor maior que zero.'
      );
      return;
    }

    const servicesLabels = selectedList.map((s) =>
      s.pricingType === 'per_nail' ? `${s.name} (${selectedMap[s.id]}x)` : s.name
    );
    const finalServices = servicesLabels.length > 0 ? servicesLabels : ['Atendimento avulso'];

    if (mode === 'appointment') {
      const appointmentData = {
        id: editingItem?.id || `apt-${Date.now()}`,
        clientName: clientName.trim(),
        phone: phone.trim(),
        date,
        time,
        services: finalServices,
        duration,
        amount: numericAmount,
        status: editingItem?.status || 'scheduled',
        notes: notes.trim(),
      };
      onSaveAppointment(appointmentData);
      if (addToCalendar) {
        exportAppointmentToAppleCalendar(appointmentData);
      }
    } else {
      onSaveTransaction({
        clientName: clientName.trim(),
        phone: phone.trim(),
        services: finalServices,
        serviceDate: date,
        time,
        amount: numericAmount,
        paymentStatus,
        paymentMethod: paymentStatus === 'paid' ? paymentMethod : null,
        paidDate: paymentStatus === 'paid' ? paidDate : null,
        dueDate: paymentStatus === 'paid' ? paidDate : dueDate,
      });
    }
    onClose();
  }

  const title =
    mode === 'appointment'
      ? editingItem
        ? 'Editar agendamento'
        : 'Novo agendamento'
      : 'Novo lançamento no caixa';

  return (
    <Sheet open={open} onClose={onClose} title={title} subtitle="Preenchimento rápido em segundos">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="f-client" className="text-[13px] font-semibold text-on-surface">
              Nome da cliente
            </label>
            <input
              id="f-client"
              type="text"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Ex.: Camila Mendes"
              className="w-full h-11 px-3 rounded-md bg-surface-low border border-outline text-on-surface placeholder:text-on-surface-variant"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="f-phone" className="text-[13px] font-semibold text-on-surface-variant">
              WhatsApp (opcional)
            </label>
            <input
              id="f-phone"
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(67) 99999-9999"
              className="w-full h-11 px-3 rounded-md bg-surface-low border border-outline text-on-surface tabular-nums placeholder:text-on-surface-variant"
            />
          </div>
        </div>

        {/* Chips de Serviços */}
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-semibold text-on-surface">Serviços</span>
          <div
            className="flex flex-wrap gap-2 max-h-44 overflow-y-auto pr-1"
            role="group"
            aria-label="Selecionar serviços"
          >
            {servicesCatalog.map((svc) => {
              const active = Boolean(selectedMap[svc.id]);
              return (
                <button
                  key={svc.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleService(svc)}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-semibold tabular-nums border transition-colors ${
                    active
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-low text-on-surface border-outline hover:bg-surface-high'
                  }`}
                >
                  {svc.name} · {formatServiceChipPrice(svc)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Steppers de Quantidade para Serviços "Por unha" */}
        {perNailSelected.length > 0 && (
          <div className="rounded-md bg-surface-low border border-outline p-3 space-y-2.5">
            {perNailSelected.map((svc) => {
              const qty = selectedMap[svc.id] || 1;
              return (
                <div key={svc.id} className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-on-surface truncate">{svc.name}</p>
                    <p className="text-[11px] text-on-surface-variant tabular-nums">
                      {qty} {qty === 1 ? 'unha' : 'unhas'} × {formatBRL(svc.price)} ={' '}
                      {formatBRL(qty * svc.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateNailQty(svc.id, -1)}
                      aria-label={`Diminuir unhas de ${svc.name}`}
                      className="w-8 h-8 rounded-full bg-surface-container border border-outline inline-flex items-center justify-center text-on-surface"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-6 text-center text-[14px] font-bold tabular-nums text-on-surface">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateNailQty(svc.id, 1)}
                      aria-label={`Aumentar unhas de ${svc.name}`}
                      className="w-8 h-8 rounded-full bg-surface-container border border-outline inline-flex items-center justify-center text-on-surface"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Aviso automático de regras (ex.: Manutenção até 20 dias) */}
        {activeNotes.map((svc) => (
          <div
            key={svc.id}
            className="rounded-md bg-pendente-container px-3 py-2 flex items-start gap-2 text-[12px] font-medium text-pendente"
          >
            <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>{svc.name}:</strong> {svc.note}
            </span>
          </div>
        ))}

        {/* Data + Horário + Valor */}
        <div className="grid grid-cols-[1.35fr_1fr] sm:grid-cols-3 gap-2.5 sm:gap-3">
          <div className="flex flex-col gap-1.5 min-w-0">
            <div className="flex items-center justify-between">
              <label htmlFor="f-date" className="text-[13px] font-semibold text-on-surface">
                Data
              </label>
              <button
                type="button"
                onClick={() => setDate(date === today ? addDaysISO(today, 1) : today)}
                className="text-[12px] font-semibold text-primary dark:text-on-framboesa-tint hover:underline"
              >
                {date === today ? 'Amanhã' : 'Hoje'}
              </button>
            </div>
            <input
              id="f-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full h-11 px-2.5 rounded-md bg-surface-low border border-outline text-on-surface text-[14px] tabular-nums"
            />
          </div>

          <div className="flex flex-col gap-1.5 min-w-0">
            <label htmlFor="f-time" className="text-[13px] font-semibold text-on-surface">
              Horário
            </label>
            <input
              id="f-time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full h-11 px-2.5 rounded-md bg-surface-low border border-outline text-on-surface text-[14px] tabular-nums"
            />
          </div>

          <div className="col-span-2 sm:col-span-1 flex flex-col gap-1.5">
            <label htmlFor="f-amount" className="text-[13px] font-semibold text-on-surface">
              {hasCustomQuote ? 'Valor combinado (R$)' : 'Valor total (R$)'}
            </label>
            <input
              id="f-amount"
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="90,00"
              className={`w-full h-11 px-3 rounded-md bg-surface-low text-on-surface font-bold tabular-nums ${
                hasCustomQuote ? 'border-2 border-pendente' : 'border border-outline'
              }`}
            />
          </div>
        </div>

        {mode === 'appointment' ? (
          <>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="f-notes" className="text-[13px] font-semibold text-on-surface-variant">
                Observação (opcional)
              </label>
              <input
                id="f-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex.: Prefere esmalte renda ou francesinha"
                className="w-full h-11 px-3 rounded-md bg-surface-low border border-outline text-on-surface placeholder:text-on-surface-variant"
              />
            </div>

            <label className="flex items-center gap-3 rounded-md bg-surface-low border border-outline px-3.5 py-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={addToCalendar}
                onChange={(e) => setAddToCalendar(e.target.checked)}
                className="w-4 h-4 rounded accent-primary"
              />
              <CalendarPlus
                className="w-4 h-4 text-primary dark:text-on-framboesa-tint shrink-0"
                aria-hidden="true"
              />
              <span className="text-[13px] font-semibold text-on-surface">
                Adicionar ao Calendário do iPhone ao salvar
              </span>
            </label>
          </>
        ) : (
          <div className="space-y-3 pt-2 border-t border-outline">
            <SegmentedControl
              ariaLabel="Situação do pagamento"
              value={paymentStatus}
              onChange={setPaymentStatus}
              options={[
                { value: 'paid', label: 'Recebido' },
                { value: 'pending', label: 'A receber depois' },
              ]}
            />

            {paymentStatus === 'paid' ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PAYMENT_METHODS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={paymentMethod === m.id}
                      onClick={() => setPaymentMethod(m.id)}
                      className={`h-10 rounded-md text-[13px] font-semibold border transition-colors ${
                        paymentMethod === m.id
                          ? 'border-2 border-primary bg-framboesa-tint text-on-framboesa-tint'
                          : 'border-outline bg-surface-low text-on-surface'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="f-paid-date" className="text-[13px] font-semibold text-on-surface">
                    Data em que entrou no caixa
                  </label>
                  <input
                    id="f-paid-date"
                    type="date"
                    value={paidDate}
                    onChange={(e) => setPaidDate(e.target.value)}
                    className="w-full h-11 px-3 rounded-md bg-surface-low border border-outline text-on-surface tabular-nums"
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="f-due-date" className="text-[13px] font-semibold text-on-surface">
                  Previsão de recebimento
                </label>
                <input
                  id="f-due-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full h-11 px-3 rounded-md bg-surface-low border border-outline text-on-surface tabular-nums"
                />
              </div>
            )}
          </div>
        )}

        {conflictingAppointments.length > 0 && (
          <div
            role="status"
            className="rounded-md bg-atrasado-container px-3 py-2.5 flex items-start gap-2 text-[12px] font-medium text-atrasado"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Conflito de horário:</strong> sobrepõe{' '}
              {conflictingAppointments
                .map((c) => `${c.clientName} (${c.time}–${getAppointmentInterval(c).endTime})`)
                .join(', ')}
              . Se for encaixe, você ainda pode salvar normalmente.
            </span>
          </div>
        )}

        {error && (
          <p role="alert" className="text-[13px] text-atrasado bg-atrasado-container px-3 py-2 rounded-md">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-4 rounded-full bg-surface-low text-on-surface text-[14px] font-semibold"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="h-11 px-5 rounded-full bg-primary text-on-primary liquid-glass-primary text-[14px] font-semibold hover:opacity-95"
          >
            {mode === 'appointment' ? 'Salvar agendamento' : 'Salvar lançamento'}
          </button>
        </div>
      </form>
    </Sheet>
  );
}

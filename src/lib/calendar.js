function pad2(n) {
  return String(n).padStart(2, '0');
}

function toICSUtc(dateObj) {
  return (
    dateObj.getUTCFullYear() +
    pad2(dateObj.getUTCMonth() + 1) +
    pad2(dateObj.getUTCDate()) +
    'T' +
    pad2(dateObj.getUTCHours()) +
    pad2(dateObj.getUTCMinutes()) +
    pad2(dateObj.getUTCSeconds()) +
    'Z'
  );
}

function escapeICSText(text) {
  return String(text || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function buildVEvent(apt) {
  const [year, month, day] = (apt.date || '').split('-').map(Number);
  const [hour, minute] = (apt.time || '09:00').split(':').map(Number);
  const durationMinutes = Math.max(15, Number(apt.duration) || 60);

  const start = new Date(year, month - 1, day, hour, minute, 0);
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);
  const now = new Date();

  const servicesText = (apt.services || []).join(', ') || 'Atendimento';
  const summary = `${apt.clientName} · ${servicesText}`;

  // Mantém privacidade na tela bloqueada (sem exibir valor em R$)
  const descriptionParts = [`Cliente: ${apt.clientName}`, `Serviços: ${servicesText}`];
  if (apt.phone) descriptionParts.push(`WhatsApp: ${apt.phone}`);
  if (apt.notes) descriptionParts.push(`Observação: ${apt.notes}`);

  const uid = `${apt.id || `apt-${start.getTime()}`}@julianalima.naildesigner`;

  return [
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${toICSUtc(now)}`,
    `DTSTART:${toICSUtc(start)}`,
    `DTEND:${toICSUtc(end)}`,
    `SUMMARY:${escapeICSText(summary)}`,
    `DESCRIPTION:${escapeICSText(descriptionParts.join('\n'))}`,
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    'TRIGGER:-PT30M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeICSText(`Atendimento de ${apt.clientName} em 30 minutos`)}`,
    'END:VALARM',
    'END:VEVENT',
  ].join('\r\n');
}

function triggerICSDownload(icsContent, filename) {
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Mantém o Blob vivo por 60s para o iOS Safari/PWA concluir a leitura assíncrona
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export function exportAppointmentToAppleCalendar(apt) {
  if (!apt?.date || !apt?.time) return;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Juliana Lima Nail Designer//Agenda PWA//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    buildVEvent(apt),
    'END:VCALENDAR',
    '',
  ].join('\r\n');

  const slug = (apt.clientName || 'cliente')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  triggerICSDownload(ics, `horario-${slug || 'atendimento'}-${apt.date}.ics`);
}

export function exportListToAppleCalendar(appointments, label = 'agenda') {
  const valid = (appointments || []).filter((a) => a?.date && a?.time);
  if (valid.length === 0) return;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Juliana Lima Nail Designer//Agenda PWA//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Juliana Lima — Agenda',
    ...valid.map(buildVEvent),
    'END:VCALENDAR',
    '',
  ].join('\r\n');

  triggerICSDownload(ics, `juliana-lima-${label}.ics`);
}

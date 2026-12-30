import React, { useState } from 'react';
import { Cloud, Download, Upload, Trash2, Smartphone, Share } from 'lucide-react';
import { ServiceCatalogManager } from '../ui/ServiceCatalogManager';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { hashPin } from '../../lib/security';
import { DEFAULT_SERVICES, todayISO } from '../../lib/format';

const AUTOLOCK_OPTIONS = [
  { value: 0, label: 'Off' },
  { value: 2, label: '2 min' },
  { value: 5, label: '5 min' },
  { value: 15, label: '15 min' },
];

export function SettingsView({
  user,
  isCloudMode,
  settings,
  auditLogs,
  appointments,
  transactions,
  onUpdateSettings,
  onRestoreBackup,
  onClearAllData,
  onSignOut,
}) {
  const [editingPin, setEditingPin] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [feedback, setFeedback] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const { canPromptInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();

  async function handleSavePin(e) {
    e.preventDefault();
    if (newPin.length < 4) {
      setFeedback('Digite um PIN numérico de 4 a 6 dígitos.');
      return;
    }
    const pinHash = await hashPin(newPin);
    onUpdateSettings({ pinHash }, 'Alteração de PIN de segurança', 'PIN atualizado com hash SHA-256');
    setNewPin('');
    setEditingPin(false);
    setFeedback('PIN salvo com segurança.');
  }

  function handleRemovePin() {
    onUpdateSettings({ pinHash: null }, 'PIN de segurança removido', 'Bloqueio por PIN desativado');
    setEditingPin(false);
    setFeedback('Bloqueio por PIN desativado.');
  }

  function handleExportJSON() {
    const payload = {
      version: '3.0.0',
      exportedAt: new Date().toISOString(),
      appointments,
      transactions,
      settings: { ...settings, pinHash: null },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `juliana-lima-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback('Backup JSON exportado.');
  }

  function handleImportJSON(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        onRestoreBackup(parsed);
        setFeedback('Backup restaurado com sucesso.');
      } catch {
        setFeedback('Arquivo inválido. Selecione um JSON exportado pelo aplicativo.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      {/* Coluna Esquerda */}
      <div className="flex flex-col gap-6">
        {/* 1. Conta e Sincronização */}
        <section aria-labelledby="sec-conta" className="flex flex-col gap-2">
          <h2
            id="sec-conta"
            className="text-[12px] font-semibold uppercase tracking-wider text-on-surface-variant px-1"
          >
            Conta e Sincronização
          </h2>
          <div className="rounded-lg bg-surface-container hairline-card p-5 shadow-sm flex items-center justify-between gap-3">
            <div className="min-w-0 flex flex-col gap-1.5">
              <p className="text-[16px] font-semibold text-on-surface truncate">
                {isCloudMode ? user?.email || 'Conta autenticada' : 'Modo Local (Navegador)'}
              </p>
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-pago-container text-pago text-[12px] font-medium">
                  <Cloud className="w-3.5 h-3.5" aria-hidden="true" />
                  {isCloudMode ? 'Firestore ativo' : 'Salvo localmente'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              className="shrink-0 px-4 h-9 rounded-md bg-surface-low border border-outline text-on-surface text-[13px] font-semibold hover:bg-surface-high transition-colors"
            >
              Sair
            </button>
          </div>
        </section>

        {/* 2. Aplicativo no Celular (PWA Android & iOS) */}
        <section aria-labelledby="sec-pwa" className="flex flex-col gap-2">
          <h2
            id="sec-pwa"
            className="text-[12px] font-semibold uppercase tracking-wider text-on-surface-variant px-1"
          >
            Instalar no Celular (PWA)
          </h2>
          <div className="rounded-lg bg-surface-container hairline-card p-5 shadow-sm flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-md bg-framboesa-tint text-on-framboesa-tint flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[15px] font-semibold text-on-surface">
                  {isInstalled ? 'App instalado na tela inicial' : 'Use como aplicativo no Android e iOS'}
                </p>
                <p className="text-[12px] text-on-surface-variant mt-0.5">
                  {isInstalled
                    ? 'Você já está usando o app em tela cheia com cache offline.'
                    : isIOS
                    ? 'No Safari do iPhone/iPad, toque no ícone de Compartilhar e escolha "Adicionar à Tela de Início".'
                    : 'Instale na tela inicial para abrir em tela cheia sem a barra do navegador.'}
                </p>
              </div>
            </div>

            {!isInstalled && canPromptInstall && (
              <button
                type="button"
                onClick={promptInstall}
                className="h-10 px-4 rounded-full bg-primary text-on-primary liquid-glass-primary text-[13px] font-semibold self-start"
              >
                Instalar aplicativo agora
              </button>
            )}

            {!isInstalled && isIOS && (
              <div className="rounded-md bg-surface-low px-3.5 py-2.5 text-[12px] text-on-surface-variant flex items-center gap-2">
                <Share className="w-4 h-4 text-primary dark:text-on-framboesa-tint shrink-0" aria-hidden="true" />
                <span>
                  Safari → <strong>Compartilhar</strong> → <strong>Adicionar à Tela de Início</strong>
                </span>
              </div>
            )}
          </div>
        </section>

        {/* 3. Serviços e Preços (Seção Dedicada) */}
        <section aria-labelledby="sec-servicos" className="flex flex-col gap-2">
          <div className="px-1 flex flex-col gap-0.5">
            <h2
              id="sec-servicos"
              className="text-[12px] font-semibold uppercase tracking-wider text-on-surface-variant"
            >
              Serviços e Preços
            </h2>
            <p className="text-[12px] text-on-surface-variant">
              Alterações atualizam automaticamente os chips de Novo agendamento, sem mudar o histórico
              financeiro já lançado.
            </p>
          </div>
          <ServiceCatalogManager
            services={settings.services || DEFAULT_SERVICES}
            onSaveServices={(nextServices, detail) => {
              onUpdateSettings({ services: nextServices }, 'Tabela de serviços atualizada', detail);
              setFeedback('Tabela de serviços salva.');
            }}
          />
        </section>
      </div>

      {/* Coluna Direita: Segurança, Backup e Auditoria */}
      <div className="flex flex-col gap-6">
        {/* 4. Segurança e Privacidade */}
        <section aria-labelledby="sec-seguranca" className="flex flex-col gap-2">
          <h2
            id="sec-seguranca"
            className="text-[12px] font-semibold uppercase tracking-wider text-on-surface-variant px-1"
          >
            Segurança e Privacidade
          </h2>
          <div className="rounded-lg bg-surface-container hairline-card divide-y divide-outline shadow-sm">
            <div className="p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[16px] font-semibold text-on-surface">PIN de bloqueio</p>
                  <p className="text-[12px] font-medium text-on-surface-variant">
                    {settings.pinHash ? 'Ativo · Criptografia SHA-256' : 'Desativado'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingPin((v) => !v)}
                  className="px-4 h-9 rounded-md bg-framboesa-tint text-on-framboesa-tint text-[13px] font-semibold hover:opacity-90"
                >
                  {settings.pinHash ? 'Alterar PIN' : 'Criar PIN'}
                </button>
              </div>

              {editingPin && (
                <form onSubmit={handleSavePin} className="flex flex-wrap gap-2 pt-2">
                  <label htmlFor="pin-input" className="sr-only">
                    Novo PIN numérico
                  </label>
                  <input
                    id="pin-input"
                    type="password"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="4 a 6 dígitos"
                    className="flex-1 min-w-[140px] h-10 px-3 rounded-md bg-surface-low border border-outline text-on-surface tabular-nums"
                  />
                  <button
                    type="submit"
                    className="h-10 px-4 rounded-md bg-primary text-on-primary text-[13px] font-semibold"
                  >
                    Salvar
                  </button>
                  {settings.pinHash && (
                    <button
                      type="button"
                      onClick={handleRemovePin}
                      className="h-10 px-3 rounded-md bg-atrasado-container text-atrasado text-[13px] font-semibold"
                    >
                      Remover
                    </button>
                  )}
                </form>
              )}
            </div>

            <div className="p-5 flex flex-col gap-3">
              <div>
                <p className="text-[16px] font-semibold text-on-surface">Auto-bloqueio por inatividade</p>
                <p className="text-[12px] font-medium text-on-surface-variant">
                  Bloqueia o caixa automaticamente quando o PIN estiver ativo
                </p>
              </div>
              <div
                role="radiogroup"
                aria-label="Tempo de auto-bloqueio"
                className="grid grid-cols-4 p-1 rounded-full liquid-glass"
              >
                {AUTOLOCK_OPTIONS.map((opt) => {
                  const active = settings.autoLockMinutes === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() =>
                        onUpdateSettings(
                          { autoLockMinutes: opt.value },
                          'Auto-bloqueio atualizado',
                          opt.value === 0 ? 'Desativado' : `Definido para ${opt.label}`
                        )
                      }
                      className={`py-1.5 rounded-full text-[13px] font-semibold tabular-nums transition-all ${
                        active
                          ? 'liquid-glass-pill text-on-surface'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          {feedback && <p className="text-[12px] font-semibold text-pago px-1">{feedback}</p>}
        </section>

        {/* 5. Backup e Dados */}
        <section aria-labelledby="sec-backup" className="flex flex-col gap-2">
          <h2
            id="sec-backup"
            className="text-[12px] font-semibold uppercase tracking-wider text-on-surface-variant px-1"
          >
            Backup e Dados
          </h2>
          <div className="rounded-lg bg-surface-container hairline-card p-5 shadow-sm flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportJSON}
                className="h-10 px-4 rounded-md bg-surface-low border border-outline text-on-surface text-[13px] font-semibold inline-flex items-center gap-2 hover:bg-surface-high"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Exportar backup JSON
              </button>

              <label className="h-10 px-4 rounded-md bg-surface-low border border-outline text-on-surface text-[13px] font-semibold inline-flex items-center gap-2 hover:bg-surface-high cursor-pointer">
                <Upload className="w-4 h-4" aria-hidden="true" />
                Restaurar backup
                <input type="file" accept="application/json" onChange={handleImportJSON} className="sr-only" />
              </label>

            </div>

            <div className="pt-3 border-t border-outline">
              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="h-10 px-4 rounded-md bg-atrasado-container text-atrasado text-[13px] font-semibold inline-flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  Limpar todos os atendimentos
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2 bg-atrasado-container p-3 rounded-md">
                  <span className="text-[12px] font-semibold text-atrasado flex-1">
                    Esta ação apaga toda a agenda e o histórico financeiro. Continuar?
                  </span>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="h-8 px-3 rounded-sm bg-surface-container text-on-surface text-[12px] font-semibold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllData();
                      setConfirmClear(false);
                    }}
                    className="h-8 px-3 rounded-sm bg-atrasado text-white text-[12px] font-semibold"
                  >
                    Apagar tudo
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 6. Registro de Atividades */}
        <section aria-labelledby="sec-auditoria" className="flex flex-col gap-2">
          <h2
            id="sec-auditoria"
            className="text-[12px] font-semibold uppercase tracking-wider text-on-surface-variant px-1"
          >
            Registro de Atividades
          </h2>
          <div className="rounded-lg bg-surface-container hairline-card divide-y divide-outline shadow-sm overflow-hidden">
            {auditLogs.length === 0 ? (
              <p className="p-5 text-[14px] text-on-surface-variant">Nenhuma atividade registrada ainda.</p>
            ) : (
              auditLogs.slice(0, 15).map((log) => (
                <div key={log.id} className="px-5 py-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-on-surface">
                      {log.title || log.action}
                    </p>
                    {log.detail && (
                      <p className="text-[12px] font-medium text-on-surface-variant mt-0.5 truncate">
                        {log.detail}
                      </p>
                    )}
                  </div>
                  <span className="text-[12px] font-medium text-on-surface-variant tabular-nums shrink-0">
                    {new Date(log.timestamp).toLocaleString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

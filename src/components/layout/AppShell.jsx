import React from 'react';
import {
  CalendarDays,
  Wallet,
  Banknote,
  SlidersHorizontal,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Sun,
  Moon,
} from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';

const NAV_ITEMS = [
  { id: 'agenda', label: 'Agenda', icon: CalendarDays },
  { id: 'cashflow', label: 'Caixa', icon: Wallet },
  { id: 'receivables', label: 'Receber', icon: Banknote },
  { id: 'settings', label: 'Ajustes', icon: SlidersHorizontal },
];

export function AppShell({
  activeTab,
  onTabChange,
  privacyMode,
  onTogglePrivacy,
  isDark,
  onToggleTheme,
  hasPin,
  onLockNow,
  onPrimaryAction,
  pendingCount,
  isCloudMode,
  children,
}) {
  const activeItem = NAV_ITEMS.find((i) => i.id === activeTab) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col lg:flex-row overflow-x-clip">
      {/* Desktop Floating Inset Sidebar (Liquid Glass) */}
      <div className="hidden lg:block lg:w-72 lg:shrink-0 p-4 sticky top-0 h-screen">
        <aside
          aria-label="Navegação principal"
          className="h-full rounded-xl liquid-glass p-4 flex flex-col justify-between"
        >
          <div className="flex flex-col gap-6">
            <div className="px-2 pt-1 flex flex-col gap-2">
              <BrandLogo size="md" />
              <div className="flex items-center gap-1.5">
                <span
                  role="status"
                  aria-label={isCloudMode ? 'Nuvem sincronizada' : 'Modo local'}
                  className="inline-block w-2 h-2 rounded-full bg-pago"
                />
                <span className="text-[12px] font-medium text-on-surface-variant">
                  {isCloudMode ? 'Nuvem sincronizada' : 'Modo local'}
                </span>
              </div>
            </div>

            <nav aria-label="Menu lateral">
              <ul className="flex flex-col gap-1.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = item.id === activeTab;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        aria-current={active ? 'page' : undefined}
                        onClick={() => onTabChange(item.id)}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-full text-[15px] font-semibold transition-all duration-150 ${
                          active
                            ? 'liquid-glass-active-nav text-primary dark:text-on-framboesa-tint'
                            : 'text-on-surface-variant hover:bg-surface-low/60 hover:text-on-surface'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon className="w-5 h-5" strokeWidth={active ? 2.3 : 1.8} aria-hidden="true" />
                          <span>{item.label}</span>
                        </span>
                        {item.id === 'receivables' && pendingCount > 0 && (
                          <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-pendente-container text-pendente text-[12px] font-semibold tabular-nums">
                            {pendingCount}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          <div className="pt-4 border-t border-outline px-2 flex flex-col gap-1.5 text-[12px] text-on-surface-variant">
            <span className="font-semibold text-on-surface">Atalhos</span>
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              <span>
                <kbd className="px-1.5 py-0.5 rounded bg-surface-container/70 border border-outline text-on-surface font-mono text-[11px]">
                  N
                </kbd>{' '}
                Novo
              </span>
              <span>
                <kbd className="px-1.5 py-0.5 rounded bg-surface-container/70 border border-outline text-on-surface font-mono text-[11px]">
                  P
                </kbd>{' '}
                Privacidade
              </span>
              <span>
                <kbd className="px-1.5 py-0.5 rounded bg-surface-container/70 border border-outline text-on-surface font-mono text-[11px]">
                  T
                </kbd>{' '}
                Tema
              </span>
              <span>
                <kbd className="px-1.5 py-0.5 rounded bg-surface-container/70 border border-outline text-on-surface font-mono text-[11px]">
                  L
                </kbd>{' '}
                PIN
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar with Liquid Glass Capsules */}
        <header className="sticky top-0 z-30 header-fade pt-safe pb-2">
          <div className="max-w-[1040px] mx-auto px-4 lg:px-6 h-14 flex items-center justify-between gap-3">
            <h1 className="text-[28px] lg:text-[26px] font-bold tracking-tight text-on-surface truncate">
              {activeItem.label}
            </h1>

            <div className="flex items-center gap-2 shrink-0">
              <div className="liquid-glass rounded-full p-1 flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={onToggleTheme}
                  aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
                  aria-pressed={isDark}
                  title={isDark ? 'Modo claro (T)' : 'Modo escuro (T)'}
                  className="w-9 h-9 inline-flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container/60 transition-colors"
                >
                  {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>

                <button
                  type="button"
                  onClick={onTogglePrivacy}
                  aria-label={privacyMode ? 'Mostrar valores financeiros' : 'Ocultar valores financeiros'}
                  aria-pressed={privacyMode}
                  title={privacyMode ? 'Mostrar valores (P)' : 'Ocultar valores (P)'}
                  className={`w-9 h-9 inline-flex items-center justify-center rounded-full transition-colors ${
                    privacyMode
                      ? 'liquid-glass-active-nav text-primary dark:text-on-framboesa-tint'
                      : 'text-on-surface hover:bg-surface-container/60'
                  }`}
                >
                  {privacyMode ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>

                {hasPin && (
                  <button
                    type="button"
                    onClick={onLockNow}
                    aria-label="Bloquear tela com PIN"
                    title="Bloquear com PIN (L)"
                    className="w-9 h-9 inline-flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container/60 transition-colors"
                  >
                    <Lock className="w-5 h-5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onPrimaryAction}
                className="h-11 px-4 rounded-full bg-primary text-on-primary liquid-glass-primary text-[15px] font-semibold inline-flex items-center gap-1 hover:opacity-95 active:scale-[0.98] transition-all"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Novo</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-[1040px] w-full mx-auto px-4 lg:px-6 pt-3 pb-32 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Floating Bottom Tab Capsule (Mobile Only — Liquid Glass) */}
      <nav
        aria-label="Abas principais"
        className="lg:hidden fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[404px] z-30 rounded-full liquid-glass p-1.5"
        style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
      >
        <ul className="grid grid-cols-4 items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeTab;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onTabChange(item.id)}
                  className={`relative w-full min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-full transition-all duration-150 ${
                    active
                      ? 'liquid-glass-active-nav text-primary dark:text-on-framboesa-tint'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <span className="relative">
                    <Icon className="w-[21px] h-[21px]" strokeWidth={active ? 2.3 : 1.8} aria-hidden="true" />
                    {item.id === 'receivables' && pendingCount > 0 && (
                      <span
                        aria-label={`${pendingCount} pendências`}
                        className="absolute -top-1.5 -right-3 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-pendente-container text-pendente text-[10px] font-bold tabular-nums"
                      >
                        {pendingCount}
                      </span>
                    )}
                  </span>
                  <span className="text-[11px] font-semibold leading-tight">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

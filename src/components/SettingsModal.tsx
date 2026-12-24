import { useRef, useState, type ChangeEvent } from 'react';
import { Download, RotateCcw, ShieldCheck, Upload, X } from 'lucide-react';
import { useBudgetStore } from '../store/useBudgetStore';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const exchangeRate = useBudgetStore((s) => s.exchangeRate);
  const setExchangeRate = useBudgetStore((s) => s.setExchangeRate);
  const exportSnapshot = useBudgetStore((s) => s.exportSnapshot);
  const importSnapshot = useBudgetStore((s) => s.importSnapshot);
  const resetDefaults = useBudgetStore((s) => s.resetDefaults);

  const [rateDraft, setRateDraft] = useState(String(exchangeRate));
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleSaveRate = () => {
    const parsed = Number(rateDraft);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setFeedback({ type: 'error', text: 'Ingresa un tipo de cambio válido mayor a 0.' });
      return;
    }
    setExchangeRate(parsed);
    setFeedback({ type: 'ok', text: `Tipo de cambio actualizado: 1 USD = $${parsed.toFixed(2)} MXN.` });
  };

  const handleExport = () => {
    const data = exportSnapshot();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cashome-presupuesto-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setFeedback({ type: 'ok', text: 'Respaldo descargado en formato JSON.' });
  };

  const handleImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const result = importSnapshot(parsed);
      if (result.ok) {
        setFeedback({ type: 'ok', text: 'Respaldo importado correctamente.' });
        setRateDraft(String(useBudgetStore.getState().exchangeRate));
      } else {
        setFeedback({ type: 'error', text: result.error ?? 'Error al importar el archivo.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'El archivo seleccionado no es un JSON válido.' });
    } finally {
      e.target.value = '';
    }
  };

  const handleReset = () => {
    resetDefaults();
    setRateDraft(String(useBudgetStore.getState().exchangeRate));
    setFeedback({ type: 'ok', text: 'Se reiniciaron los conceptos iniciales con montos en cero.' });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2">
          <h2 id="settings-title" className="text-lg font-bold text-slate-900 dark:text-white">
            Configuración y respaldo
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar configuración"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Exchange rate */}
        <div className="mt-5">
          <label
            htmlFor="exchange-rate-input"
            className="block text-sm font-semibold text-slate-800 dark:text-slate-100"
          >
            Tipo de cambio (MXN por 1 USD)
          </label>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Se usa para convertir automáticamente partidas entre pesos mexicanos y dólares.
          </p>
          <div className="mt-2 flex gap-2">
            <input
              id="exchange-rate-input"
              type="number"
              min="0.01"
              step="0.01"
              value={rateDraft}
              onChange={(e) => setRateDraft(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            />
            <button
              type="button"
              onClick={handleSaveRate}
              className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-700"
            >
              Guardar
            </button>
          </div>
        </div>

        {/* Backup / Restore */}
        <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Respaldo de datos (JSON)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Download className="h-4 w-4" />
              Exportar
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Upload className="h-4 w-4" />
              Importar
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImport}
              className="hidden"
            />
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/30"
          >
            <RotateCcw className="h-4 w-4" />
            Restaurar plantilla inicial en cero
          </button>
        </div>

        {/* Feedback */}
        {feedback && (
          <p
            className={`mt-4 rounded-lg px-3 py-2 text-xs font-medium ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
            }`}
          >
            {feedback.text}
          </p>
        )}

        {/* Privacy note */}
        <div className="mt-5 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-400">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
          <p>
            Privacidad total: tu información se almacena únicamente en el navegador de este
            dispositivo (`localStorage`) y no se envía a ningún servidor.
          </p>
        </div>
      </div>
    </div>
  );
}

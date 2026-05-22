'use client';

import { useState, useEffect, useRef } from 'react';
import { X, Calendar, Clock, CheckCircle2 } from 'lucide-react';
import { Produto } from '@/types';

interface BookingModalProps {
  produto: Produto;
  onConfirm: (agendamentoEm: string) => void;
  onClose: () => void;
}

const HORARIOS_DISPONIVEIS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
  '17:00', '17:30', '18:00',
];

function getTodayStr(): string {
  const d = new Date();
  return d.toISOString().split('T')[0];
}

function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
}

export function BookingModal({ produto, onConfirm, onClose }: BookingModalProps) {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const overlayRef = useRef<HTMLDivElement>(null);

  const todayStr = getTodayStr();

  // Close on ESC
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const handleConfirm = () => {
    if (!selectedDate || !selectedTime) return;
    // Build ISO 8601: combine date + time in local timezone
    const iso = new Date(`${selectedDate}T${selectedTime}:00`).toISOString();
    onConfirm(iso);
  };

  const canConfirm = !!selectedDate && !!selectedTime;

  const formatPreco = (preco: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(preco);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      {/* Panel */}
      <div className="relative w-full max-w-md bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl shadow-violet-900/20 overflow-hidden animate-booking-in">
        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center flex-shrink-0">
              <Calendar size={18} className="text-violet-400" />
            </div>
            <div>
              <h3 className="text-white font-bold text-base leading-tight">Agendar Serviço</h3>
              <p className="text-gray-500 text-xs mt-0.5 line-clamp-1">{produto.nome}</p>
            </div>
          </div>
          <button
            id="btn-fechar-booking-modal"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-gray-800 transition-colors flex-shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Price pill */}
        <div className="px-5 pt-4">
          <span className="inline-flex items-center gap-1.5 bg-violet-600/15 border border-violet-500/20 text-violet-300 text-sm font-semibold px-3 py-1 rounded-full">
            {formatPreco(produto.preco)} / sessão
          </span>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5">
          {/* Date picker */}
          <div>
            <label htmlFor="booking-date" className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
              <Calendar size={14} className="text-violet-400" />
              Data do agendamento *
            </label>
            <input
              id="booking-date"
              type="date"
              min={todayStr}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm
                focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-transparent
                transition-all [color-scheme:dark]"
            />
          </div>

          {/* Time picker */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
              <Clock size={14} className="text-violet-400" />
              Horário disponível *
            </label>
            <div className="grid grid-cols-4 gap-2 max-h-44 overflow-y-auto pr-1 scrollbar-thin">
              {HORARIOS_DISPONIVEIS.map((h) => (
                <button
                  key={h}
                  type="button"
                  id={`btn-horario-${h.replace(':', '')}`}
                  onClick={() => setSelectedTime(h)}
                  className={`py-2 rounded-xl text-sm font-medium transition-all duration-150 active:scale-95 ${
                    selectedTime === h
                      ? 'bg-violet-600 text-white border-2 border-violet-500 shadow-lg shadow-violet-500/20'
                      : 'bg-gray-800 text-gray-400 border border-gray-700 hover:border-violet-500/50 hover:text-violet-300'
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>

          {/* Summary */}
          {canConfirm && (
            <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/20 rounded-xl p-3 text-sm animate-fade-in">
              <CheckCircle2 size={16} className="text-green-400 flex-shrink-0" />
              <span className="text-green-300">
                <span className="font-semibold">{formatDate(selectedDate)}</span> às{' '}
                <span className="font-semibold">{selectedTime}</span>
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 pb-5 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-gray-700 text-gray-400 hover:text-white hover:border-gray-600 font-medium text-sm transition-colors"
          >
            Cancelar
          </button>
          <button
            id="btn-confirmar-agendamento"
            type="button"
            onClick={handleConfirm}
            disabled={!canConfirm}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500
              disabled:from-gray-700 disabled:to-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed
              text-white font-bold text-sm transition-all duration-200 active:scale-95 flex items-center justify-center gap-2"
          >
            <Calendar size={15} />
            Confirmar Agendamento
          </button>
        </div>
      </div>
    </div>
  );
}

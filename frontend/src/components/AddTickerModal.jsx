import React, { useState, useEffect } from 'react';
import { X, PlusCircle, AlertCircle } from 'lucide-react';

export default function AddTickerModal({ isOpen, onClose, onAdd }) {
  const [ticker, setTicker] = useState('');
  const [error, setError] = useState('');

  // Limpa o estado quando o modal fecha
  useEffect(() => {
    if (!isOpen) {
      setTicker('');
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanTicker = ticker.trim().toUpperCase();

    if (!cleanTicker) {
      setError('Por favor, insira um ticker.');
      return;
    }

    // Validação regex básica para formato de tickers
    // Aceita letras e números, opcionalmente terminando com .SA (para ações da B3)
    const regexValida = /^[A-Z0-9]+(\.[A-Z]{2})?$/;
    if (!regexValida.test(cleanTicker)) {
      setError('Formato inválido. Use letras e números (ex: AAPL, PETR4.SA).');
      return;
    }

    onAdd(cleanTicker);
    onClose();
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(5, 7, 12, 0.8)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      animation: 'fadeInOverlay 0.2s ease-out'
    }}>
      <div 
        className="glass-panel animate-fade-in"
        style={{
          width: '450px',
          padding: '28px',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}
      >
        {/* Cabeçalho */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '20px', fontWeight: 700 }}>Monitorar Nova Ação</h3>
          <button 
            onClick={onClose}
            style={{ color: 'var(--text-secondary)', transition: 'color 0.2s' }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
          >
            <X size={18} />
          </button>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label htmlFor="tickerInput" style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Código do Ticker (Símbolo de Ação)
            </label>
            <input
              id="tickerInput"
              type="text"
              placeholder="Ex: PETR4.SA ou AAPL"
              value={ticker}
              onChange={(e) => {
                setTicker(e.target.value);
                setError('');
              }}
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: '10px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: error ? '1px solid var(--color-venda)' : '1px solid var(--border-color)',
                color: '#fff',
                fontSize: '14px',
                outline: 'none',
                transition: 'border-color 0.2s'
              }}
              onFocus={(e) => {
                if (!error) e.currentTarget.style.borderColor = 'var(--primary)';
              }}
              onBlur={(e) => {
                if (!error) e.currentTarget.style.borderColor = 'var(--border-color)';
              }}
              autoFocus
            />
          </div>

          {/* Dicas de preenchimento */}
          <div className="glass-panel" style={{ padding: '14px', background: 'rgba(255, 255, 255, 0.01)', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
            <AlertCircle size={16} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>Dicas de Ticker:</p>
              <ul style={{ paddingLeft: '14px' }}>
                <li>Ações brasileiras (B3) precisam de <strong>.SA</strong> no final. Exemplo: <strong>ITUB4.SA</strong>, <strong>VALE3.SA</strong>.</li>
                <li>Ações americanas (Nasdaq/NYSE) usam apenas a sigla. Exemplo: <strong>AAPL</strong>, <strong>MSFT</strong>, <strong>TSLA</strong>.</li>
              </ul>
            </div>
          </div>

          {/* Mensagem de Erro */}
          {error && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-venda)', fontSize: '13px', fontWeight: 500 }}>
              <AlertCircle size={15} />
              {error}
            </div>
          )}

          {/* Ações */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
            <button
              type="button"
              onClick={onClose}
              className="glass-panel-interactive"
              style={{
                padding: '10px 16px',
                borderRadius: '10px',
                border: '1px solid var(--border-color)',
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--text-secondary)',
              }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="glass-panel-interactive"
              style={{
                padding: '10px 20px',
                borderRadius: '10px',
                background: 'var(--primary-gradient)',
                color: '#fff',
                fontSize: '13px',
                fontWeight: 600,
                boxShadow: '0 4px 15px rgba(124, 58, 237, 0.25)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <PlusCircle size={16} />
              Adicionar
            </button>
          </div>
        </form>
      </div>

      <style>{`
        @keyframes fadeInOverlay {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

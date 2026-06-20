import React from 'react';
import { TrendingUp, BarChart2, PieChart, RefreshCw, Layers } from 'lucide-react';

export default function Sidebar({ acoes, selectedTicker, setSelectedTicker, onRefreshAll, isRefreshing }) {
  // Calcula estatísticas rápidas
  const totalAcoes = acoes.length;
  const recomendacoes = acoes.reduce((acc, acao) => {
    const rec = acao.ultima_analise?.recommendation || 'Pendente';
    acc[rec] = (acc[rec] || 0) + 1;
    return acc;
  }, {});

  return (
    <aside className="glass-panel" style={{
      width: '280px',
      height: 'calc(100vh - 40px)',
      position: 'sticky',
      top: '20px',
      display: 'flex',
      flexDirection: 'column',
      padding: '24px',
      gap: '32px',
      zIndex: 10
    }}>
      {/* Header / Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          background: 'var(--primary-gradient)',
          padding: '10px',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 15px rgba(124, 58, 237, 0.4)'
        }}>
          <TrendingUp size={24} color="#fff" />
        </div>
        <div>
          <h1 style={{ fontSize: '18px', fontWeight: 800, letterSpacing: '-0.5px', background: 'linear-gradient(to right, #fff, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            AegisTrade
          </h1>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>
            IA Financial Analyser
          </span>
        </div>
      </div>

      {/* Menu de Navegação */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <button 
          onClick={() => setSelectedTicker(null)}
          className="glass-panel-interactive"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            width: '100%',
            borderRadius: '12px',
            color: !selectedTicker ? 'var(--primary-hover)' : 'var(--text-secondary)',
            background: !selectedTicker ? 'rgba(139, 92, 246, 0.1)' : 'transparent',
            border: !selectedTicker ? '1px solid rgba(139, 92, 246, 0.2)' : '1px solid transparent',
            fontWeight: 500,
            fontSize: '14px',
            textAlign: 'left'
          }}
        >
          <Layers size={18} />
          Visão Geral
        </button>
      </nav>

      {/* Seção de Métricas Globais */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: 'auto' }}>
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
          <h3 style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px', fontWeight: 700 }}>
            Estatísticas do Monitor
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Ações Monitoradas:</span>
              <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{totalAcoes}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Recomendações:</span>
              <span style={{ fontWeight: 600, color: 'var(--color-compra)' }}>
                {recomendacoes['COMPRA'] || 0} Compra
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-secondary)' }}></span>
              <span style={{ fontWeight: 600, color: 'var(--color-manter)' }}>
                {recomendacoes['MANTER'] || 0} Manter
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-secondary)' }}></span>
              <span style={{ fontWeight: 600, color: 'var(--color-venda)' }}>
                {recomendacoes['VENDA'] || 0} Venda
              </span>
            </div>
          </div>
        </div>

        {/* Botão de Rodar Pipeline de Atualização */}
        <button
          onClick={onRefreshAll}
          disabled={isRefreshing}
          className="glass-panel-interactive"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            width: '100%',
            padding: '14px',
            borderRadius: '12px',
            background: 'var(--primary-gradient)',
            color: '#fff',
            fontWeight: 600,
            fontSize: '13px',
            boxShadow: '0 4px 20px rgba(124, 58, 237, 0.25)',
            cursor: isRefreshing ? 'not-allowed' : 'pointer',
            opacity: isRefreshing ? 0.7 : 1
          }}
        >
          <RefreshCw size={16} className={isRefreshing ? "spin-animation" : ""} style={{
            animation: isRefreshing ? 'spin 1.5s linear infinite' : 'none'
          }} />
          {isRefreshing ? 'Analisando Mercado...' : 'Atualizar Análises'}
        </button>
      </div>

      {/* Adiciona estilo da animação de rotação via tag style */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </aside>
  );
}

import React from 'react';
import { Plus, Trash2, ArrowUpRight, ArrowDownRight, TrendingUp } from 'lucide-react';

export default function StockList({ acoes, onSelect, onOpenAddModal, onDeleteTicker, selectedTicker }) {
  
  const formatarPreco = (ticker, preco) => {
    if (preco === undefined || preco === null) return 'Carregando...';
    const isBRL = ticker.endsWith('.SA');
    return isBRL 
      ? `R$ ${preco.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : `$ ${preco.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const getRecommendationBadge = (recommendation) => {
    if (!recommendation) {
      return (
        <span style={{
          backgroundColor: 'rgba(156, 163, 175, 0.1)',
          color: 'var(--text-secondary)',
          padding: '6px 12px',
          borderRadius: '20px',
          fontSize: '11px',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.5px'
        }}>
          Pendente
        </span>
      );
    }

    let color = 'var(--text-secondary)';
    let bg = 'rgba(156, 163, 175, 0.1)';

    if (recommendation === 'COMPRA') {
      color = 'var(--color-compra)';
      bg = 'var(--color-compra-light)';
    } else if (recommendation === 'VENDA') {
      color = 'var(--color-venda)';
      bg = 'var(--color-venda-light)';
    } else if (recommendation === 'MANTER') {
      color = 'var(--color-manter)';
      bg = 'var(--color-manter-light)';
    }

    return (
      <span style={{
        backgroundColor: bg,
        color: color,
        padding: '6px 12px',
        borderRadius: '20px',
        fontSize: '11px',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        border: `1px solid ${color}33`
      }}>
        {recommendation}
      </span>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
      {/* Topo da Lista */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 700 }}>Ações em Monitoramento</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Selecione uma ação para visualizar a análise detalhada e gráfico temporal
          </p>
        </div>
        <button
          onClick={onOpenAddModal}
          className="glass-panel-interactive"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '12px',
            background: 'var(--primary-gradient)',
            color: '#fff',
            fontWeight: 600,
            fontSize: '13px',
            boxShadow: '0 4px 15px rgba(124, 58, 237, 0.3)'
          }}
        >
          <Plus size={16} />
          Adicionar Ação
        </button>
      </div>

      {/* Grid de Cards */}
      {acoes.length === 0 ? (
        <div className="glass-panel" style={{
          padding: '48px',
          textAlign: 'center',
          color: 'var(--text-secondary)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px'
        }}>
          <TrendingUp size={48} color="var(--text-muted)" />
          <div>
            <p style={{ fontWeight: 600, fontSize: '16px', color: 'var(--text-primary)' }}>Nenhuma ação cadastrada</p>
            <p style={{ fontSize: '13px' }}>Clique no botão acima para adicionar o primeiro ticker à carteira de análises.</p>
          </div>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '20px'
        }}>
          {acoes.map((acao) => {
            const isSelected = selectedTicker === acao.ticker;
            const variacaoPositiva = acao.variacao >= 0;
            const rec = acao.ultima_analise?.recommendation;

            return (
              <div
                key={acao.ticker}
                onClick={() => onSelect(acao)}
                className="glass-panel-interactive animate-fade-in"
                style={{
                  padding: '20px',
                  cursor: 'pointer',
                  position: 'relative',
                  border: isSelected ? '1px solid rgba(139, 92, 246, 0.5)' : '1px solid var(--border-color)',
                  background: isSelected ? 'rgba(16, 22, 40, 0.85)' : 'var(--bg-card)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px'
                }}
              >
                {/* Cabeçalho do Card */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {acao.ticker}
                    </h3>
                    <p style={{
                      fontSize: '12px',
                      color: 'var(--text-secondary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: '180px'
                    }}>
                      {acao.nome || acao.ticker}
                    </p>
                  </div>
                  {getRecommendationBadge(rec)}
                </div>

                {/* Info de Preço */}
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                  <span style={{ fontSize: '24px', fontWeight: 800 }}>
                    {formatarPreco(acao.ticker, acao.preco_atual)}
                  </span>
                  
                  {acao.variacao !== undefined && (
                    <span style={{
                      display: 'flex',
                      alignItems: 'center',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: variacaoPositiva ? 'var(--color-compra)' : 'var(--color-venda)'
                    }}>
                      {variacaoPositiva ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                      {Math.abs(acao.variacao)}%
                    </span>
                  )}
                </div>

                {/* Rodapé do Card */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: '12px',
                  marginTop: '4px'
                }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    {acao.ultima_atualizacao
                      ? `Atualizado: ${new Date(acao.ultima_atualizacao.seconds * 1000).toLocaleDateString('pt-BR')}`
                      : 'Aguardando Crawler'}
                  </span>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Parar de monitorar o ticker ${acao.ticker}?`)) {
                        onDeleteTicker(acao.ticker);
                      }
                    }}
                    style={{
                      color: 'var(--text-muted)',
                      padding: '4px',
                      borderRadius: '8px',
                      transition: 'color 0.2s, background 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = 'var(--color-venda)';
                      e.currentTarget.style.background = 'var(--color-venda-light)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = 'var(--text-muted)';
                      e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

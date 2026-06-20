import React from 'react';
import { 
  X, TrendingUp, AlertTriangle, Target, Info, Calendar, 
  ArrowUpRight, ArrowDownRight 
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid 
} from 'recharts';
import ReactMarkdown from 'react-markdown';

export default function StockDetails({ acao, onClose }) {
  if (!acao) return null;

  const historicoOrdenado = acao.historico 
    ? [...acao.historico].sort((a, b) => new Date(a.data) - new Date(b.data))
    : [];

  const ultimasAnalises = acao.ultima_analise || {};
  const rec = ultimasAnalises.recommendation || 'PENDENTE';

  // Configuração dinâmica de cores de acordo com a recomendação da IA
  const getThemeColor = () => {
    switch (rec) {
      case 'COMPRA':
        return { hex: '#10b981', rgb: '16, 185, 129' };
      case 'VENDA':
        return { hex: '#ef4444', rgb: '239, 68, 68' };
      case 'MANTER':
        return { hex: '#f59e0b', rgb: '245, 158, 11' };
      default:
        return { hex: '#8b5cf6', rgb: '139, 92, 246' };
    }
  };

  const theme = getThemeColor();

  const formatarPreco = (preco) => {
    if (preco === undefined || preco === null) return '-';
    const isBRL = acao.ticker.endsWith('.SA');
    return isBRL 
      ? `R$ ${preco.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : `$ ${preco.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Customização do Tooltip do Gráfico
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="glass-panel" style={{ padding: '12px', border: `1px solid ${theme.hex}55`, fontSize: '13px' }}>
          <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
            {new Date(data.data + 'T00:00:00').toLocaleDateString('pt-BR')}
          </p>
          <p style={{ color: theme.hex, fontWeight: 700 }}>
            Fechamento: {formatarPreco(data.fechamento)}
          </p>
          {data.volume && (
            <p style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>
              Vol: {data.volume.toLocaleString('pt-BR')}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-panel animate-fade-in" style={{
      padding: '24px',
      display: 'flex',
      flexDirection: 'column',
      gap: '24px',
      width: '100%',
      position: 'relative'
    }}>
      {/* Botão de Fechar */}
      <button
        onClick={onClose}
        style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          color: 'var(--text-secondary)',
          background: 'rgba(255, 255, 255, 0.05)',
          padding: '8px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.2s'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = '#fff';
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = 'var(--text-secondary)';
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
        }}
      >
        <X size={18} />
      </button>

      {/* Cabeçalho de Detalhes */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <span style={{ 
          fontSize: '12px', 
          fontWeight: 700, 
          color: theme.hex, 
          letterSpacing: '1px', 
          textTransform: 'uppercase' 
        }}>
          Visão Detalhada
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-primary)' }}>
            {acao.ticker}
          </h2>
          <span style={{ fontSize: '15px', color: 'var(--text-secondary)', fontWeight: 500 }}>
            {acao.nome}
          </span>
        </div>
      </div>

      {/* Grid de Cards Rápidos */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '16px'
      }}>
        {/* Preço Atual */}
        <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px', background: 'rgba(255,255,255,0.02)' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <TrendingUp size={14} />
            Preço Atual
          </span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '20px', fontWeight: 700 }}>{formatarPreco(acao.preco_atual)}</span>
            <span style={{ 
              fontSize: '12px', 
              fontWeight: 600, 
              color: acao.variacao >= 0 ? 'var(--color-compra)' : 'var(--color-venda)',
              display: 'flex',
              alignItems: 'center'
            }}>
              {acao.variacao >= 0 ? '+' : ''}{acao.variacao}%
            </span>
          </div>
        </div>

        {/* Recomendação da IA */}
        <div className="glass-panel" style={{ 
          padding: '16px', 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '6px', 
          background: `rgba(${theme.rgb}, 0.05)`, 
          borderLeft: `3px solid ${theme.hex}` 
        }}>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Sugestão da IA</span>
          <span style={{ fontSize: '20px', fontWeight: 800, color: theme.hex }}>
            {rec}
          </span>
        </div>

        {/* Preço Alvo */}
        <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px', background: 'rgba(255,255,255,0.02)' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Target size={14} />
            Preço Alvo Est.
          </span>
          <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>
            {ultimasAnalises.target_price || 'N/A'}
          </span>
        </div>

        {/* Data da Análise */}
        <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px', background: 'rgba(255,255,255,0.02)' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Calendar size={14} />
            Data da Análise
          </span>
          <span style={{ fontSize: '16px', fontWeight: 600 }}>
            {ultimasAnalises.data_analise 
              ? new Date(ultimasAnalises.data_analise).toLocaleDateString('pt-BR', { hour: '2-digit', minute: '2-digit' })
              : 'N/A'}
          </span>
        </div>
      </div>

      {/* Gráfico da Linha do Tempo */}
      <div className="glass-panel" style={{ padding: '20px', height: '320px', background: 'rgba(6, 9, 19, 0.4)' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '16px' }}>
          Histórico de Fechamento (Últimos 30 dias)
        </h3>
        {historicoOrdenado.length > 0 ? (
          <ResponsiveContainer width="100%" height="90%">
            <AreaChart data={historicoOrdenado} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPreco" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={theme.hex} stopOpacity={0.4}/>
                  <stop offset="95%" stopColor={theme.hex} stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis 
                dataKey="data" 
                stroke="var(--text-muted)" 
                fontSize={11}
                tickFormatter={(dataStr) => new Date(dataStr + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
              />
              <YAxis 
                stroke="var(--text-muted)" 
                fontSize={11} 
                domain={['auto', 'auto']}
                tickFormatter={(val) => val.toFixed(1)}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="fechamento" 
                stroke={theme.hex} 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorPreco)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
            Nenhum dado histórico disponível para plotar o gráfico.
          </div>
        )}
      </div>

      {/* Conteúdo de Análise da IA */}
      {rec !== 'PENDENTE' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Análise de Tendências e Avaliação de Riscos */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', flexWrap: 'wrap' }}>
            {/* Tendências */}
            <div className="glass-panel" style={{ padding: '20px', background: 'rgba(255,255,255,0.01)' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Info size={16} color="var(--primary)" />
                Tendências do Histórico
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                {ultimasAnalises.trend_analysis}
              </p>
            </div>

            {/* Avaliação de Riscos */}
            <div className="glass-panel" style={{ padding: '20px', background: 'rgba(255,255,255,0.01)' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertTriangle size={16} color="var(--color-venda)" />
                Fatores de Risco
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                {ultimasAnalises.risk_assessment}
              </p>
            </div>
          </div>

          {/* Justificativa Detalhada em Markdown */}
          <div className="glass-panel" style={{ padding: '24px', background: 'rgba(255,255,255,0.01)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
              Justificativa Técnica do Analista IA
            </h3>
            
            {/* Estilo embutido para renderização adequada do Markdown */}
            <div className="markdown-body" style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.7' }}>
              <ReactMarkdown>{ultimasAnalises.justification}</ReactMarkdown>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <p style={{ fontWeight: 600 }}>Aguardando análise da inteligência artificial.</p>
          <p style={{ fontSize: '13px', marginTop: '6px' }}>Rode o script backend/analyzer.py para atualizar esta ação e gerar a análise do Gemini.</p>
        </div>
      )}

      {/* Adiciona estilo CSS para formatar as tags markdown renderizadas */}
      <style>{`
        .markdown-body h1, .markdown-body h2, .markdown-body h3 {
          color: var(--text-primary);
          margin-top: 16px;
          margin-bottom: 12px;
          font-weight: 700;
        }
        .markdown-body h3 { font-size: 15px; }
        .markdown-body p { margin-bottom: 12px; }
        .markdown-body ul, .markdown-body ol {
          margin-bottom: 12px;
          padding-left: 20px;
        }
        .markdown-body li { margin-bottom: 6px; }
        .markdown-body strong { color: var(--text-primary); }
        .markdown-body table {
          width: 100%;
          border-collapse: collapse;
          margin: 16px 0;
          font-size: 13px;
        }
        .markdown-body th, .markdown-body td {
          border: 1px solid var(--border-color);
          padding: 8px 12px;
          text-align: left;
        }
        .markdown-body th {
          background-color: rgba(255, 255, 255, 0.03);
          color: var(--text-primary);
        }
      `}</style>
    </div>
  );
}

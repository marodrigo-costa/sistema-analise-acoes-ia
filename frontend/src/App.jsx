import React, { useState, useEffect } from 'react';
import { db } from './firebase';
import { 
  collection, onSnapshot, doc, setDoc, deleteDoc, 
  serverTimestamp, addDoc 
} from 'firebase/firestore';
import Sidebar from './components/Sidebar';
import StockList from './components/StockList';
import StockDetails from './components/StockDetails';
import AddTickerModal from './components/AddTickerModal';
import { TrendingUp, Sparkles, Code } from 'lucide-react';

export default function App() {
  const [acoes, setAcoes] = useState([]);
  const [selectedTicker, setSelectedTicker] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [dbStatus, setDbStatus] = useState('conectando'); // conectando, online, erro_env, erro_conexao

  // Verifica se as credenciais do Firebase foram preenchidas no .env
  useEffect(() => {
    const api_key = import.meta.env.VITE_FIREBASE_API_KEY;
    if (!api_key || api_key === 'SUA_API_KEY_WEB' || api_key === '') {
      setDbStatus('erro_env');
    }
  }, []);

  // Escuta as atualizações das ações no Firestore em tempo real
  useEffect(() => {
    if (dbStatus === 'erro_env') return;

    try {
      const acoesRef = collection(db, 'acoes');
      const unsubscribe = onSnapshot(acoesRef, 
        (snapshot) => {
          const listaAcoes = [];
          snapshot.forEach((doc) => {
            listaAcoes.push({ ticker: doc.id, ...doc.data() });
          });
          setAcoes(listaAcoes);
          setDbStatus('online');
        },
        (error) => {
          console.error("Erro ao escutar Firestore: ", error);
          setDbStatus('erro_conexao');
        }
      );

      return () => unsubscribe();
    } catch (e) {
      console.error(e);
      setDbStatus('erro_conexao');
    }
  }, [dbStatus]);

  // Função para adicionar ticker no Firestore
  const handleAddTicker = async (ticker) => {
    if (dbStatus !== 'online') return;
    
    try {
      const docRef = doc(db, 'acoes', ticker);
      await setDoc(docRef, {
        ticker: ticker,
        nome: ticker.split('.')[0],
        preco_atual: null,
        variacao: null,
        historico: [],
        ultima_atualizacao: null,
        cadastrado_em: serverTimestamp()
      });
      console.log(`Ticker ${ticker} adicionado com sucesso!`);
    } catch (error) {
      console.error("Erro ao adicionar ticker: ", error);
      alert("Erro ao adicionar ticker no Firestore. Verifique suas regras de segurança.");
    }
  };

  // Função para remover ticker do Firestore
  const handleDeleteTicker = async (ticker) => {
    if (dbStatus !== 'online') return;

    try {
      const docRef = doc(db, 'acoes', ticker);
      await deleteDoc(docRef);
      if (selectedTicker === ticker) {
        setSelectedTicker(null);
      }
      console.log(`Ticker ${ticker} removido com sucesso!`);
    } catch (error) {
      console.error("Erro ao remover ticker: ", error);
      alert("Erro ao remover ticker do Firestore.");
    }
  };

  // Solicita atualização de dados (escreve um comando no Firestore)
  const handleRefreshAll = async () => {
    if (dbStatus !== 'online') return;

    setIsRefreshing(true);
    try {
      // Registra a intenção de rodar o pipeline no Firestore
      await addDoc(collection(db, 'comandos'), {
        comando: 'rodar_pipeline',
        timestamp: serverTimestamp()
      });
      
      // Exibe orientação amigável
      alert(
        "Pedido de atualização registrado no Firestore!\n\n" +
        "Como a arquitetura é Serverless/Firestore-based, para processar as análises " +
        "você deve executar o script Python no terminal:\n" +
        "python backend/analyzer.py\n\n" +
        "O script lerá o pedido e atualizará os dados das ações em tempo real no dashboard."
      );
    } catch (error) {
      console.error("Erro ao registrar comando: ", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const acaoSelecionada = acoes.find(a => a.ticker === selectedTicker);

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      gap: '24px',
      padding: '20px',
      maxWidth: '1600px',
      margin: '0 auto',
      width: '100%'
    }}>
      {/* 1. Sidebar Fixo */}
      <Sidebar 
        acoes={acoes} 
        selectedTicker={selectedTicker} 
        setSelectedTicker={setSelectedTicker} 
        onRefreshAll={handleRefreshAll}
        isRefreshing={isRefreshing}
      />

      {/* 2. Conteúdo Principal */}
      <main style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        minWidth: 0 // Evita que elementos flex transbordem
      }}>
        {/* Banner Superior com Efeito Glassmorphism */}
        <header className="glass-panel" style={{
          padding: '20px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'linear-gradient(to right, rgba(16, 22, 40, 0.7), rgba(26, 21, 59, 0.4))'
        }}>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
              Painel de Decisões com IA <Sparkles size={18} color="var(--primary-hover)" />
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              Análise de mercado preditiva baseada em padrões de linha do tempo e inteligência generativa.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: dbStatus === 'online' ? 'var(--color-compra)' : 'var(--color-venda)',
              boxShadow: dbStatus === 'online' ? '0 0 10px var(--color-compra)' : '0 0 10px var(--color-venda)'
            }} />
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
              Status: {dbStatus.replace('_', ' ')}
            </span>
          </div>
        </header>

        {/* Telas de Erro ou Conexão Pendente */}
        {dbStatus === 'erro_env' && (
          <div className="glass-panel animate-fade-in" style={{ padding: '40px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            <h2 style={{ color: 'var(--color-venda)' }}>Credenciais do Firebase Pendentes</h2>
            <p style={{ maxWidth: '600px', color: 'var(--text-secondary)', fontSize: '14px' }}>
              Para que a interface React funcione, você precisa preencher as variáveis do Firebase no seu arquivo <strong>.env</strong> localizado na raiz do projeto.
            </p>
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '16px', borderRadius: '8px', textAlign: 'left', fontFamily: 'monospace', fontSize: '12px', width: '100%', maxWidth: '500px' }}>
              VITE_FIREBASE_API_KEY=sua_key<br />
              VITE_FIREBASE_PROJECT_ID=seu_id<br />
              ...
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Após salvar o arquivo .env, reinicie o servidor web de desenvolvimento do React.
            </p>
          </div>
        )}

        {dbStatus === 'conectando' && (
          <div className="glass-panel" style={{ padding: '80px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <p style={{ fontWeight: 600, fontSize: '16px' }}>Conectando ao banco de dados do Firebase...</p>
          </div>
        )}

        {dbStatus === 'erro_conexao' && (
          <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            <h3 style={{ color: 'var(--color-venda)', marginBottom: '12px' }}>Falha na Conexão</h3>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Não foi possível estabelecer conexão com o Firebase Firestore. Verifique suas regras de segurança de leitura/escrita e se as chaves no arquivo <strong>.env</strong> estão corretas.
            </p>
          </div>
        )}

        {/* Layout Principal Online (Lado a Lado ou Único) */}
        {dbStatus === 'online' && (
          <div style={{
            display: 'flex',
            gap: '24px',
            flexDirection: acaoSelecionada ? 'row' : 'column',
            alignItems: 'flex-start',
            flex: 1
          }}>
            {/* Lado Esquerdo: Lista de Ações */}
            <div style={{
              flex: acaoSelecionada ? '0 0 40%' : '1 1 auto',
              width: '100%',
              transition: 'all 0.3s ease'
            }}>
              <StockList 
                acoes={acoes} 
                onSelect={(acao) => setSelectedTicker(acao.ticker)}
                onOpenAddModal={() => setIsAddModalOpen(true)}
                onDeleteTicker={handleDeleteTicker}
                selectedTicker={selectedTicker}
              />
            </div>

            {/* Lado Direito: Detalhes da Ação Selecionada */}
            {acaoSelecionada ? (
              <div style={{ flex: '1 1 60%', width: '100%', minWidth: 0 }}>
                <StockDetails 
                  acao={acaoSelecionada} 
                  onClose={() => setSelectedTicker(null)} 
                />
              </div>
            ) : (
              // Mensagem de Boas-Vindas quando nenhuma ação está aberta
              acoes.length > 0 && (
                <div className="glass-panel animate-fade-in" style={{
                  padding: '60px 40px',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '20px',
                  background: 'rgba(16, 22, 40, 0.3)',
                  border: '1px dashed var(--border-color)',
                  marginTop: '12px'
                }}>
                  <div style={{
                    background: 'rgba(139, 92, 246, 0.1)',
                    padding: '16px',
                    borderRadius: '50%',
                    color: 'var(--primary-hover)'
                  }}>
                    <Code size={36} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>
                      Nenhuma ação selecionada
                    </h3>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', maxWidth: '400px', lineHeight: '1.6' }}>
                      Clique em qualquer ação na lista acima para explorar seus dados históricos de preços em gráficos de área e ler o parecer técnico emitido pelo Google Gemini.
                    </p>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </main>

      {/* 3. Modal de Inclusão */}
      <AddTickerModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAdd={handleAddTicker}
      />
    </div>
  );
}

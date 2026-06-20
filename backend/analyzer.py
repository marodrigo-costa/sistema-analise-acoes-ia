import os
import json
import datetime
from pathlib import Path
import yfinance as yf
from dotenv import load_dotenv
import firebase_admin
from firebase_admin import credentials, firestore
from google import genai
from google.genai import types

# 1. Carrega as variáveis de ambiente
env_path = Path(__file__).resolve().parent.parent / '.env'
load_dotenv(dotenv_path=env_path)

# Verifica a chave do Gemini
gemini_key = os.getenv("GEMINI_API_KEY")
if not gemini_key:
    print("\n[Aviso] A variável GEMINI_API_KEY não foi encontrada no seu arquivo .env.")
    print("Por favor, acesse o Google AI Studio (https://aistudio.google.com/) e adicione a chave ao arquivo .env:")
    print("GEMINI_API_KEY=sua_chave_aqui\n")

# 2. Inicialização do Firebase Admin SDK
db = None
credentials_path = Path(__file__).resolve().parent / 'firebase-credentials.json'

if not credentials_path.exists():
    print("\n[Aviso] O arquivo 'backend/firebase-credentials.json' não foi encontrado.")
    print("Para conectar ao Firebase, siga os passos abaixo:")
    print("1. Vá para o Console do Firebase (https://console.firebase.google.com/).")
    print("2. Selecione seu projeto e clique no ícone de engrenagem (Configurações do Projeto) -> Contas de Serviço.")
    print("3. Clique em 'Gerar nova chave privada' e faça o download do arquivo JSON.")
    print(f"4. Renomeie o arquivo para 'firebase-credentials.json' e coloque-o na pasta: {credentials_path.parent}\n")
else:
    try:
        cred = credentials.Certificate(str(credentials_path))
        firebase_admin.initialize_app(cred)
        db = firestore.client()
        print("Firebase Admin SDK inicializado com sucesso!")
    except Exception as e:
        print(f"Erro ao inicializar o Firebase: {e}")

# 3. Inicialização do Cliente Gemini
client = None
if gemini_key:
    try:
        # O cliente lê automaticamente a chave da variável de ambiente GEMINI_API_KEY
        client = genai.Client()
        print("Cliente Gemini inicializado com sucesso!")
    except Exception as e:
        print(f"Erro ao inicializar o cliente Gemini: {e}")

def obter_tickers_para_analise():
    """Retorna uma lista de tickers a serem monitorados. Se o Firestore estiver ativo, 
    busca de lá. Caso contrário ou se estiver vazio, usa uma lista padrão de ações brasileiras/americanas."""
    tickers_padrao = ["PETR4.SA", "VALE3.SA", "AAPL", "MGLU3.SA", "WEGE3.SA"]
    
    if db is None:
        print(f"Firebase offline. Usando tickers padrão: {tickers_padrao}")
        return tickers_padrao

    try:
        # Busca da coleção 'config' ou cria os tickers padrão se a coleção 'acoes' estiver vazia
        acoes_ref = db.collection("acoes")
        docs = acoes_ref.stream()
        tickers = [doc.id for doc in docs]
        
        if not tickers:
            print("Nenhum ticker encontrado no Firestore. Cadastrando tickers padrão...")
            for ticker in tickers_padrao:
                # Criar um documento inicial simples para o ticker
                acoes_ref.document(ticker).set({
                    "ticker": ticker,
                    "nome": ticker.split('.')[0],
                    "cadastrado_em": firestore.SERVER_TIMESTAMP
                })
            return tickers_padrao
        
        return tickers
    except Exception as e:
        print(f"Erro ao ler tickers do Firestore: {e}. Usando tickers padrão.")
        return tickers_padrao

def coletar_dados_acao(ticker):
    """Coleta o histórico de preços dos últimos 90 dias usando yfinance."""
    print(f"Coletando dados para: {ticker}...")
    try:
        ticker_obj = yf.Ticker(ticker)
        
        # Histórico de 90 dias
        historico = ticker_obj.history(period="3mo")
        if historico.empty:
            print(f"Nenhum histórico encontrado para o ticker {ticker}.")
            return None
            
        info = ticker_obj.info
        nome_empresa = info.get("longName", ticker)
        
        # Prepara a lista de preços para salvar e para passar para a IA
        dados_historicos = []
        for index, row in historico.iterrows():
            dados_historicos.append({
                "data": index.strftime("%Y-%m-%d"),
                "fechamento": round(float(row["Close"]), 2),
                "abertura": round(float(row["Open"]), 2),
                "maximo": round(float(row["High"]), 2),
                "minimo": round(float(row["Low"]), 2),
                "volume": int(row["Volume"])
            })
            
        # Pega a cotação mais recente
        preco_atual = round(float(historico.iloc[-1]["Close"]), 2)
        
        # Calcula variação de preço em relação ao dia anterior
        if len(historico) > 1:
            preco_anterior = float(historico.iloc[-2]["Close"])
            variacao = round(((preco_atual - preco_anterior) / preco_anterior) * 100, 2)
        else:
            variacao = 0.0
            
        return {
            "ticker": ticker,
            "nome": nome_empresa,
            "preco_atual": preco_atual,
            "variacao": variacao,
            "historico": dados_historicos
        }
    except Exception as e:
        print(f"Erro ao coletar dados para {ticker}: {e}")
        return None

def analisar_com_ia(dados_acao):
    """Envia o histórico de preços da ação para o Gemini e solicita uma análise técnica e de tendência."""
    if not client:
        print("Cliente Gemini não inicializado. Pulando análise de IA.")
        return None
        
    ticker = dados_acao["ticker"]
    nome = dados_acao["nome"]
    preco_atual = dados_acao["preco_atual"]
    historico = dados_acao["historico"]
    
    # Formata a tabela histórica para o prompt
    tabela_historica = "Data | Fechamento | Abertura | Máximo | Mínimo | Volume\n"
    for registro in historico[-20:]:  # Envia os últimos 20 dias para evitar prompts excessivamente longos e manter foco
        tabela_historica += f"{registro['data']} | {registro['fechamento']} | {registro['abertura']} | {registro['maximo']} | {registro['minimo']} | {registro['volume']}\n"
        
    prompt = f"""
Você é um Analista Financeiro Sênior especializado em mercado de ações.
Analise a seguinte ação e seu histórico de preços dos últimos dias.

Empresa: {nome} ({ticker})
Preço Atual: {preco_atual}

Histórico recente de preços (Últimos 20 dias úteis):
{tabela_historica}

Com base nesses dados de preço, volume e tendências históricas do período, faça uma análise aprofundada:
1. Avalie as tendências de curto e médio prazo da ação (se está em alta, baixa ou lateralizada).
2. Forneça uma recomendação clara de ação: "COMPRA", "VENDA" ou "MANTER".
3. Estime uma faixa de preço-alvo ou alvo médio de curto prazo baseado na tendência.
4. Descreva quais são os principais riscos de mercado ou operacionais para esta ação no momento.
5. Escreva uma justificativa técnica em formato markdown rica e profissional, explicando sua análise, focando nas flutuações da linha do tempo.

Você DEVE responder UNICAMENTE no formato JSON com as seguintes chaves. Não inclua blocos markdown extras de código (como ```json ```) além da estrutura JSON bruta ou texto explicativo fora do JSON.

JSON Schema esperado:
{{
  "recommendation": "COMPRA" | "VENDA" | "MANTER",
  "trend_analysis": "Sua análise detalhada das tendências observadas da linha do tempo aqui.",
  "target_price": "Faixa ou valor de preço alvo estimado (ex: R$ 38.00 - R$ 40.00)",
  "risk_assessment": "Sua descrição detalhada dos riscos envolvidos aqui.",
  "justification": "Sua justificativa detalhada e aprofundada formatada em Markdown (pode usar tópicos, tabelas e destaques)."
}}
"""

    print(f"Solicitando análise do Gemini para {ticker}...")
    try:
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json"
            )
        )
        
        # Trata o resultado
        dados_json = json.loads(response.text.strip())
        return dados_json
    except Exception as e:
        print(f"Erro na chamada do Gemini para {ticker}: {e}")
        # Retorno de fallback
        return {
            "recommendation": "MANTER",
            "trend_analysis": "Não foi possível gerar a análise devido a um erro técnico.",
            "target_price": "N/A",
            "risk_assessment": "N/A",
            "justification": f"Erro de integração com a IA: {str(e)}"
        }

def atualizar_firestore(dados_acao, analise_ia):
    """Grava as cotações e a análise mais recente no Firestore."""
    if db is None:
        print("Firestore não inicializado. Pulando salvamento no banco de dados.")
        return
        
    ticker = dados_acao["ticker"]
    try:
        # Prepara o payload do documento principal da ação
        doc_data = {
            "ticker": ticker,
            "nome": dados_acao["nome"],
            "preco_atual": dados_acao["preco_atual"],
            "variacao": dados_acao["variacao"],
            "historico": dados_acao["historico"][-30:],  # Armazena os últimos 30 dias na raiz para plotagem rápida
            "ultima_atualizacao": firestore.SERVER_TIMESTAMP
        }
        
        # Se a análise de IA foi realizada, insere no documento
        if analise_ia:
            doc_data["ultima_analise"] = {
                "data_analise": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "recommendation": analise_ia.get("recommendation", "MANTER"),
                "trend_analysis": analise_ia.get("trend_analysis", ""),
                "target_price": analise_ia.get("target_price", "N/A"),
                "risk_assessment": analise_ia.get("risk_assessment", ""),
                "justification": analise_ia.get("justification", "")
            }
            
        # Salva ou mescla no Firestore
        doc_ref = db.collection("acoes").document(ticker)
        doc_ref.set(doc_data, merge=True)
        print(f"Dados e análise de {ticker} atualizados no Firestore com sucesso!")
        
        # Também grava o histórico de análises em uma subcoleção para análise histórica temporal
        if analise_ia:
            analise_historica_ref = doc_ref.collection("analises_historicas").document()
            analise_historica_ref.set({
                "data_analise": firestore.SERVER_TIMESTAMP,
                "recommendation": analise_ia.get("recommendation", "MANTER"),
                "trend_analysis": analise_ia.get("trend_analysis", ""),
                "target_price": analise_ia.get("target_price", "N/A"),
                "risk_assessment": analise_ia.get("risk_assessment", ""),
                "justification": analise_ia.get("justification", "")
            })
            print(f"Histórico de análise para {ticker} registrado na subcoleção!")
            
    except Exception as e:
        print(f"Erro ao salvar dados no Firestore para {ticker}: {e}")

def executar_pipeline():
    """Função principal que gerencia o fluxo de ponta a ponta."""
    print("Iniciando Pipeline de Análise de Ações...")
    
    # Obtém a lista de tickers ativos
    tickers = obter_tickers_para_analise()
    print(f"Tickers para processar: {tickers}")
    
    for ticker in tickers:
        # 1. Coleta dados (Crawler)
        dados_acao = coletar_dados_acao(ticker)
        if not dados_acao:
            continue
            
        # 2. Gera análise com IA
        analise_ia = analisar_com_ia(dados_acao)
        
        # 3. Salva no Firestore
        atualizar_firestore(dados_acao, analise_ia)
        
    print("Pipeline de Análise de Ações concluído com sucesso!")

if __name__ == "__main__":
    executar_pipeline()

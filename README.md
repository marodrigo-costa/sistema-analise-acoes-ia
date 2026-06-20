# AegisTrade - Analisador Financeiro IA

Este é um projeto final de conclusão de curso focado no desenvolvimento de sistemas utilizando inteligência artificial generativa. A plataforma monitora ações do mercado financeiro, coleta dados históricos de forma automatizada, utiliza o modelo de IA Google Gemini para avaliar tendências gráficas temporais e sugerir tomada de decisão (Compra, Venda ou Manter), salvando tudo em tempo real no banco de dados Firebase Firestore e exibindo os resultados em um Dashboard React moderno com gráficos de área interativos.

---

## 🚀 Tecnologias Utilizadas

- **Backend / Processamento**:
  - Python 3
  - `yfinance` (Crawler para o Yahoo Finance)
  - `google-genai` (SDK Oficial do Google Gemini AI)
  - `firebase-admin` (SDK de gravação no Firestore)
- **Frontend / Interface**:
  - React (com Vite)
  - Firebase Web SDK (Sincronização em tempo real)
  - `recharts` (Gráficos interativos)
  - `lucide-react` (Ícones modernos)
  - `react-markdown` (Renderização de relatórios da IA)
- **Hospedagem & Versionamento**:
  - Git & GitHub API (Script de deploy automatizado)

---

## 🛠️ Instalação e Configuração

### 1. Clonando e Configurando o Ambiente
Primeiro, garanta que você possui os seguintes arquivos configurados no seu ambiente de desenvolvimento local:

#### O Arquivo `.env` (Raiz)
Preencha o arquivo `.env` na raiz do projeto com as chaves correspondentes:
```env
GitHubKey=ghp_... # Seu token de acesso pessoal do GitHub com escopo 'repo'
GEMINI_API_KEY=AIzaSy... # Sua chave gerada no Google AI Studio

# Credenciais de conexão do Firebase Web (usado pelo React)
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=seu-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=seu-app
VITE_FIREBASE_STORAGE_BUCKET=seu-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:123456:web:abcd
```

#### O Arquivo `backend/firebase-credentials.json`
1. Vá para o [Console do Firebase](https://console.firebase.google.com/).
2. Abra as **Configurações do Projeto** (ícone de engrenagem) e navegue até **Contas de Serviço**.
3. Clique em **Gerar nova chave privada** para fazer o download do arquivo JSON.
4. Salve o arquivo com o nome exato `firebase-credentials.json` dentro da pasta `backend/`.

---

### 2. Configurando o Backend (Python)
Abra o terminal na pasta `backend` e instale as dependências:
```bash
cd backend
pip install -r requirements.txt
```

#### Executando o Crawler & Análise
Rode o script principal para coletar cotações e gerar análises com a inteligência artificial do Gemini:
```bash
python analyzer.py
```
O script fará o download do histórico dos ativos cadastrados, consultará o Gemini 2.5 Flash, e gravará todas as informações diretamente no banco de dados Firestore.

---

### 3. Configurando o Frontend (React)
Abra o terminal na pasta `frontend` e instale as dependências e rode o servidor local:
```bash
cd frontend
npm install
npm run dev
```
Acesse o link gerado (geralmente `http://localhost:5173/`) no navegador para visualizar o dashboard.

---

## 📦 Deploy Automatizado no GitHub

Para publicar todo o projeto em um repositório no seu GitHub automaticamente, rode o script utilitário na raiz do projeto:
```bash
python deploy_github.py
```
O script criará o repositório remoto público `sistema-analise-acoes-ia` na sua conta associada ao `GitHubKey`, fará o commit inicial (respeitando o `.gitignore`) e enviará o código para a branch `main`.

import os
import re
import json
import ssl
import subprocess
import urllib.request
import urllib.error
from pathlib import Path

def carregar_github_key():
    """Carrega o token GitHubKey do arquivo .env."""
    env_path = Path(__file__).resolve().parent / '.env'
    if not env_path.exists():
        print("[Erro] Arquivo .env não encontrado.")
        return None
        
    with open(env_path, 'r', encoding='utf-8') as f:
        content = f.read()
        
    match = re.search(r'GitHubKey\s*=\s*([^\r\n]+)', content)
    if match:
        return match.group(1).strip()
    return None

def requisicao_github_api(url, token, dados=None, metodo='GET'):
    """Realiza chamadas HTTP para a API do GitHub usando urllib."""
    headers = {
        "Authorization": f"token {token}",
        "Accept": "application/vnd.github.v3+json",
        "User-Agent": "AegisTrade-Deployer"
    }
    
    corpo = None
    if dados:
        corpo = json.dumps(dados).encode('utf-8')
        headers["Content-Type"] = "application/json"
        
    req = urllib.request.Request(url, data=corpo, headers=headers, method=metodo)
    context = ssl._create_unverified_context()
    
    try:
        with urllib.request.urlopen(req, context=context) as response:
            return response.status, json.loads(response.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        erro_msg = e.read().decode('utf-8')
        try:
            erro_json = json.loads(erro_msg)
            return e.code, erro_json
        except:
            return e.code, erro_msg
    except Exception as e:
        return 500, str(e)

def obter_usuario_github(token):
    """Obtém o nome de usuário do GitHub dono do token."""
    print("Identificando usuário do GitHub...")
    status, res = requisicao_github_api("https://api.github.com/user", token)
    if status == 200:
        return res.get("login")
    else:
        print(f"[Erro] Falha ao obter usuário: {res}")
        return None

def criar_repositorio_remoto(token, nome_repo):
    """Cria um repositório no GitHub do usuário."""
    print(f"Criando repositório '{nome_repo}' no GitHub...")
    payload = {
        "name": nome_repo,
        "description": "Projeto Final: Plataforma de análise de ações com Crawler Python, IA Google Gemini, Firebase Firestore e React.",
        "private": False,
        "has_issues": True,
        "has_projects": False,
        "has_wiki": False
    }
    
    status, res = requisicao_github_api("https://api.github.com/user/repos", token, payload, 'POST')
    if status == 201:
        print(f"Repositório '{nome_repo}' criado com sucesso no GitHub!")
        return True
    elif status == 422:
        # Repositório já existe na conta
        print(f"Aviso: O repositório '{nome_repo}' já existe no seu GitHub. Prosseguindo...")
        return True
    else:
        print(f"[Erro] Falha ao criar repositório: {res}")
        return False

def executar_comando_git(args, cwd=None):
    """Executa comando de shell e retorna saída."""
    # Se git não estiver no path, tenta usar o caminho absoluto padrão no Windows
    if args and args[0] == "git":
        try:
            subprocess.run(["git", "--version"], stdout=subprocess.PIPE, stderr=subprocess.PIPE, shell=True, check=True)
        except Exception:
            caminho_absoluto = r"C:\Users\Aluno\AppData\Local\Programs\Git\cmd\git.exe"
            if os.path.exists(caminho_absoluto):
                args[0] = caminho_absoluto

    try:
        res = subprocess.run(args, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, check=True, shell=True)
        return True, res.stdout
    except subprocess.CalledProcessError as e:
        return False, e.stderr

def publicar_projeto():
    token = carregar_github_key()
    if not token or token.startswith("ghp_SUA"):
        print("[Erro] Token GitHubKey inválido ou ausente no arquivo .env.")
        return
        
    username = obter_usuario_github(token)
    if not username:
        return
        
    repo_name = "sistema-analise-acoes-ia"
    
    # 1. Cria o repositório remoto no GitHub
    if not criar_repositorio_remoto(token, repo_name):
        return
        
    print("\nInicializando e configurando Git local...")
    diretorio_raiz = Path(__file__).resolve().parent
    
    # Garante inicialização do Git
    executar_comando_git(["git", "init"], diretorio_raiz)
    
    # Configura identidade local para evitar erro de Author Identity Unknown
    executar_comando_git(["git", "config", "user.name", "Aluno"], diretorio_raiz)
    executar_comando_git(["git", "config", "user.email", "aluno@exemplo.com"], diretorio_raiz)
    
    # Adiciona todos os arquivos (respeitando o .gitignore)
    executar_comando_git(["git", "add", "."], diretorio_raiz)
    
    # Faz o commit inicial
    sucesso, msg = executar_comando_git(["git", "commit", "-m", "Commit inicial: Projeto completo com Crawler, IA, Firebase e React"], diretorio_raiz)
    if not sucesso and "nothing to commit" not in msg.lower() and "nada para comitar" not in msg.lower():
        print(f"Erro ao comitar arquivos: {msg}")
        return
        
    # Garante a branch main
    executar_comando_git(["git", "branch", "-M", "main"], diretorio_raiz)
    
    # Configura a URL de remote com autenticação embutida
    remote_url = f"https://{token}@github.com/{username}/{repo_name}.git"
    
    # Remove remote antigo se existir
    executar_comando_git(["git", "remote", "remove", "origin"], diretorio_raiz)
    
    # Adiciona novo remote
    executar_comando_git(["git", "remote", "add", "origin", remote_url], diretorio_raiz)
    
    # Faz o push para a branch main
    print("Realizando push para o repositório do GitHub...")
    sucesso_push, msg_push = executar_comando_git(["git", "push", "-u", "origin", "main"], diretorio_raiz)
    
    if sucesso_push:
        print(f"\n[Sucesso] Projeto publicado com sucesso no GitHub!")
        print(f"Acesse em: https://github.com/{username}/{repo_name}")
    else:
        print(f"\n[Erro] Falha ao enviar código para o GitHub: {msg_push}")

if __name__ == "__main__":
    publicar_projeto()

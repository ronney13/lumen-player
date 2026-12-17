# Lumen Player

Player de música elegante e simples para **Windows 11** (Electron).

## O que tem
- Reprodução local: MP3, FLAC, WAV, OGG/Opus, M4A/AAC, WebM etc. (fila, busca, capas, metadados, arrastar-e-soltar, atalhos, mídia do Windows).
- **Modo claro/escuro** com efeito de vidro (blur).
- **Equalizador automático por gênero** musical (sincroniza com o gênero da faixa) + presets manuais.
- **Rádios online do Brasil** por gênero (Pop/Rock, MPB, Samba/Pagode, Sertanejo/Forró, Funk, Gospel, Eletrônica, Lo‑Fi, Rap, Reggae, Clássica, Notícias).
- **Instaladores EXE e MSI** (Windows 11, por usuário) com opção de atalho na Área de Trabalho.
- **Atualização automática**: ao abrir o player (inclusive pelo atalho) ele verifica, baixa e instala a nova versão sozinho.

## Instalar (usuário)
Baixe o instalador na página de Releases:
- **EXE (recomendado):** `LumenPlayer-Setup-x.x.x.exe`
- **MSI:** `LumenPlayer-Setup-x.x.x.msi`

Depois de instalar, você pode definir como player padrão em **Configurações → Aplicativos → Aplicativos padrão → Lumen Player** (o app tem um botão que abre essa tela).

## Atualização automática (como funciona)
O app consulta o manifesto `update.json` publicado na **última Release** deste repositório:
`https://github.com/ronney13/lumen-player/releases/latest/download/update.json`

Ao abrir o Lumen (pelo atalho), se existir versão nova ele baixa o instalador, confere o SHA-256 e instala sozinho. Por isso, basta publicar uma nova Release para todos atualizarem.

## Publicar uma nova versão (automático via GitHub Actions)
1. Edite a versão em `package.json` (ex.: `1.1.2` -> `1.2.0`) e faça commit/push.
2. Crie uma tag `vX.Y.Z` e envie:
   ```bash
   git tag v1.2.0
   git push origin v1.2.0
   ```
3. O workflow **Release** (Actions) compila no Windows, gera o EXE, o MSI e o `update.json` e publica tudo na Release `vX.Y.Z` automaticamente.

Também dá para rodar manualmente pelo botão **Run workflow** em Actions (ele usa a versão do `package.json`).

## Build local (Windows)
Requisitos: Node.js 20+, Inno Setup 6/7 e WiX 5 (`wix` + extensão `WixToolset.UI.wixext`).
```powershell
npm.cmd install
npm.cmd run smoke
powershell -ExecutionPolicy Bypass -File build_all.ps1 -UpdateBaseUrl https://github.com/ronney13/lumen-player/releases/latest/download -UpdateNotes "Notas"
```
Artefatos em `release/`.

## Estrutura
- `src/` — main / preload / renderer (Electron)
- `build/` — ícone e scripts do instalador (Inno + WiX)
- `tools/` — build dos instaladores e geração do `update.json`
- `.github/workflows/release.yml` — release automática (EXE+MSI+update.json)

> Nota: instaladores não assinados (o SmartScreen pode pedir confirmação na primeira execução).

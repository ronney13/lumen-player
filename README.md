# Lumen Player

**Lumen Player** é um player de música elegante e simples, feito em Electron. Toca suas músicas locais, sincroniza um **equalizador automático ao gênero** de cada faixa, traz **rádios online do Brasil** por estilo musical e avisa quando há **versão nova** (Windows).

<p align="center">
  <img src="docs/screenshot.png" alt="Lumen Player - captura de tela" width="900">
</p>

## Sobre o programa

O Lumen foi feito para ser bonito, leve de usar e direto ao ponto: você adiciona suas músicas/pastas e dá play. A interface tem **modo claro e modo escuro** com efeito de vidro (*blur*/glass), capa e metadados das faixas, fila de reprodução, busca e controles no estilo dos apps modernos.

## Recursos

- **Abas no app**: **Biblioteca** (fila com filtros Todas / Curtidas / Recentes), **Playlists**, **Online** (rádios) e **Podcasts**.
- **Podcasts**: aba com o feed do **Diocast (Diolinux)** — lista de episódios com data e duração, um clique para tocar (baixa e reproduz direto do feed RSS).
- **Playlists**: crie playlists, adicione a fila atual, toque a playlist inteira ou uma faixa e remova músicas.
- **Curtidas**: coração em cada música; a aba Curtidas mostra só o que você favoritou.
- **Reprodução local**: MP3, FLAC, WAV, OGG/Opus, M4A/AAC, WebM/WMA/AIFF/APE e outros formatos suportados pelo motor de áudio.
- **Fila de reprodução**: adicionar arquivos ou pastas, arrastar e soltar, busca por título/artista/álbum, remover/limpar.
- **Capas e metadados**: título, artista, álbum, duração e capa embutida.
- **Controles**: play/pause, anterior/próxima, barra de progresso, volume/mudo, aleatório e repetição.
- **Equalizador automático por gênero**: detecta o gênero da música e aplica o preset em tempo real (Pop, Rock, MPB, Samba/Pagode, Sertanejo/Forró, Funk, Eletrônica/Dance, Hip Hop/Rap, Jazz/Lo‑Fi, Clássica, Gospel, Reggae, Metal, Voz/Notícias) + modo manual.
- **Rádios online do Brasil** na aba Online, por gênero (Pop/Rock, MPB, Samba/Pagode, Sertanejo/Forró, Funk/Pop, Gospel, Pop/Dance, Lo‑Fi, Rap, Reggae, Clássica/Light, Notícias): clique na estação para tocar, pause/retome pelo botão play.
- **Modo claro e escuro** com visual em vidro/blur, e **8 temas de cor** (Lumen, Oceano, Floresta, Sunset, Neon, Rosa, Âmbar, Mono) em Configurações → Aparência.
- **Atalhos**: Espaço, ←/→, Ctrl+←/→, ↑/↓, Ctrl+O, Del. Integração com teclas de mídia.
- **Atualização automática** (Windows): ao abrir o app ele verifica se há versão nova e mostra um popup de **Nova versão disponível** com o botão **Atualizar agora** (baixa, confere o SHA‑256 e instala na hora escolhida).

## Download / Instalação

Baixe sempre na página de [**Releases**](https://github.com/ronney13/lumen-player/releases/latest) (instaladores gerados automaticamente a cada versão).

### Windows 11 / 10 (x64)

| Arquivo | Tipo | Recomendação |
|---|---|---|
| `LumenPlayer-Setup-x.x.x.exe` | Instalador (Inno Setup) | **Recomendado** |
| `LumenPlayer-Setup-x.x.x.msi` | Instalador (MSI/WiX) | Alternativo (empresas/GPO) |
| `LumenPlayer-x.x.x-win-x64-portable.exe` | **Portable** | Sem instalar (só executar) |

- Instalador por usuário (sem administrador), com opção de **atalho na Área de Trabalho**.
- O instalador EXE pergunta o **idioma** na primeira tela: Português (Brasil), English, Español, Italiano, Français, Русский, 日本語 e 简体中文.
- Portable: não instala nada; basta rodar o `.exe`.

### macOS (Intel e Apple Silicon)

| Arquivo | Tipo |
|---|---|
| `LumenPlayer-x.x.x-mac-x64.dmg` | Instalador (Mac Intel) |
| `LumenPlayer-x.x.x-mac-arm64.dmg` | Instalador (Apple Silicon / M1+) |
| `LumenPlayer-x.x.x-mac-*.zip` | Versão compactada |

> O app para macOS não é assinado: na primeira execução, clique com o botão direito no app → **Abrir**. Se necessário: `xattr -dr com.apple.quarantine "/Applications/Lumen Player.app"`.

### Linux (x64) — Ubuntu, Fedora, Arch e outras

| Arquivo | Para quais distros |
|---|---|
| `LumenPlayer-x.x.x-linux-x64.AppImage` | **Qualquer distro** (universal, recomendado) |
| `LumenPlayer-x.x.x-linux-amd64.deb` | Ubuntu, Debian, Linux Mint, Pop!_OS, Zorin… |
| `LumenPlayer-x.x.x-linux-x86_64.rpm` | Fedora, openSUSE, RHEL… |
| *(Arch/Manjaro)* | use o **AppImage** (universal) |

**AppImage (qualquer distro):**
```bash
chmod +x LumenPlayer-*-linux-x64.AppImage
./LumenPlayer-*-linux-x64.AppImage
```
**Ubuntu/Debian:** `sudo apt install ./LumenPlayer-*-linux-amd64.deb`
**Fedora:** `sudo dnf install ./LumenPlayer-*-linux-x86_64.rpm`
**Arch/Manjaro:** use o AppImage (universal).

> Nota: a atualização automática in-app é focada no Windows. No Linux, atualize baixando a nova versão pela página de Releases.

## Definir como player padrão (Windows)

Abra o Lumen → menu **Atualizações** → **Definir como padrão** (ou Configurações do Windows → Aplicativos → Aplicativos padrão → Lumen Player).

## Atualização automática (Windows)

Manifesto: `https://github.com/ronney13/lumen-player/releases/latest/download/update.json`

Ao abrir o Lumen (pelo atalho), ele consulta o manifesto: com **Instalar atualizações automaticamente** ligado (padrão, em Configurações → Atualizações), o app baixa o instalador, valida o SHA‑256, instala e reabre sozinho. Com a opção desligada, aparece um popup de **Nova versão disponível** com o botão **Atualizar agora** (ou clique no aviso de atualização na barra do topo / em **Atualizações** na lateral). Basta publicar uma nova Release para todos receberem a atualização.

## Publicar uma nova versão (automático)

1. Aumente a `version` no `package.json` e faça commit/push.
2. Crie e envie a tag:
   ```bash
   git tag v1.3.0
   git push origin v1.3.0
   ```
3. O GitHub Actions compila no **Windows** (EXE+MSI+Portable) e no **Linux** (AppImage+deb+rpm) e publica tudo na Release automaticamente. (Também dá para rodar em **Actions → Release → Run workflow**.)

## Mobile (Android / iPhone)

O app mobile usa [Capacitor](https://capacitorjs.com/) para empacotar a mesma interface:

- `mobile/` — projeto Capacitor (`capacitor.config.json`, ponte `bridge/mobile-bridge.js`)
- `tools/sync-mobile-web.js` — copia a interface e injeta a ponte mobile

No celular funcionam: rádios online, podcasts, tocar arquivos escolhidos pelo seletor do sistema, playlists e preferências (salvas no aparelho). Recursos de desktop (atalhos, integração com o Windows, auto-update) são exclusivos do PC.

**Android** (APK gerado automaticamente pelo GitHub Actions em *Android → Run workflow*, ou localmente com Android Studio):
```bash
cd mobile
npm install
node ../tools/sync-mobile-web.js
npx cap add android
npx cap sync android
```
A cada tag `v*` o Actions gera e anexa na Release:
- `LumenPlayer-x.x.x-android.apk` — APK assinado (instala direto no celular)
- `LumenPlayer-x.x.x-android.aab` — pacote assinado para publicar na **Google Play Store**

A assinatura usa um keystore guardado fora do repositório (segredos `LUMEN_KEYSTORE_BASE64`, `LUMEN_KEYSTORE_PASSWORD`, `LUMEN_KEY_PASSWORD` no GitHub). Para a Play Store é preciso uma conta Google Play Developer e enviar o `.aab` pelo Play Console.

**iPhone/iPad** (precisa de um Mac com Xcode):
```bash
cd mobile
npm install
node ../tools/sync-mobile-web.js
npx cap add ios
npx cap sync ios
npx cap open ios
```
Para publicar na App Store é necessária uma conta Apple Developer (US$ 99/ano).

## Em breve

- 🤖 **Versão para Android** e 📱 **iPhone**: o Electron não roda em celulares, então será um app separado (ex.: Capacitor/Flutter) com a mesma proposta.

## Desenvolvimento

```powershell
npm.cmd install
npm.cmd start
npm.cmd run smoke
```

## Tecnologias
Electron, music-metadata, electron-builder, Inno Setup, WiX.

## Licença
MIT — veja [LICENSE](LICENSE).

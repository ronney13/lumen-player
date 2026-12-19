# Publicar o Lumen Player na Google Play

Materiais desta pasta:

| Arquivo | Uso na Play Console |
|---|---|
| `icon-512.png` | Ícone do app (512×512) |
| `feature-graphic.png` | Gráfico de recurso (1024×500) |
| `screenshot-1.png` | Captura de tela (telefone/tablet) |

O pacote para envio é o **AAB assinado** (`LumenPlayer-x.x.x-android.aab`), anexado a cada Release do GitHub.

## Passo a passo

1. **Conta de desenvolvedor** em <https://play.google.com/console> (taxa única de US$ 25).
2. **Criar app**: nome "Lumen Player", idioma padrão, tipo "App", gratuito.
3. **Ficha da loja** (Store listing):
   - Nome (até 30): `Lumen Player`
   - Descrição curta (até 80): `Player de música com rádios do Brasil, podcasts, YouTube e equalizador por gênero.`
   - Descrição completa: fale das abas, rádios, podcasts, EQ automático/manual, temas e privacidade (não coleta dados).
   - Ícone: `icon-512.png` · Gráfico de recurso: `feature-graphic.png` · Capturas: `screenshot-1.png`.
4. **Política de privacidade**: é obrigatório informar um link (pode ser uma página simples do GitHub Pages dizendo que o app não coleta dados).
5. **Classificação de conteúdo** e **público-alvo**: preencha o questionário.
6. **Teste fechado** (obrigatório para conta nova): envie o `.aab` em *Testing → Closed testing*, convide testadores (ex.: seu próprio e-mail), aguarde a revisão e depois promova para produção.
7. **Produção**: envie o `.aab` em *Production → Create new release* e envie para revisão.

## Assinatura

- Keystore: `C:\Users\ronne\Documents\Projeto Padrão\chaves\lumen-release.p12` (fora do repositório).
- Segredos no GitHub: `LUMEN_KEYSTORE_BASE64`, `LUMEN_KEYSTORE_PASSWORD`, `LUMEN_KEY_PASSWORD`.
- **Guarde o keystore e a senha**: sem eles não dá para atualizar o app publicado.

## Atualizar o app na loja

1. Aumente a versão no `package.json` e publique (tag `vX.Y.Z`).
2. Baixe o `.aab` assinado da Release.
3. Na Play Console: *Production → Create new release* → envie o `.aab` → revisão.

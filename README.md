# Velvet Compendium — Persona 3 Reload

Compêndio de Personas do P3R em português: afinidades (Corte, Impacto, Perfuração e elementos), atributos,
habilidades por nível, item do coração, como desbloquear, receitas de fusão e calculadora de fusão.
PWA instalável que funciona offline depois da primeira abertura.

Projeto de fã, não oficial. Dados: [megaten-fusion-tool](https://github.com/aqiu384/megaten-fusion-tool) (domínio público).

## Rodar
```bash
npm install
npm run dev        # desenvolvimento
npm test           # testes das regras de fusão
npm run build      # gera dist/
```

## Publicar (GitHub Pages)
1. Settings → Pages → Source: **GitHub Actions**.
2. Domínio próprio (ex.: `velvet.efcsys.com`): configure o CNAME no DNS da Hostinger apontando para `epilifcire-debug.github.io` e mantenha `VITE_BASE=/`.
   Sem domínio: crie a variável do repositório `VITE_BASE=/compediumpersona3reload/` (Settings → Secrets and variables → Actions → Variables).
3. Cada push na `main` testa, gera e publica.

## Atualizar os dados
```bash
python3 -I scripts/build_data.py <megaten-fusion-tool>/src/app/p3r/data <skill-effects.json> src/data
```

## Padrão EFCsys aplicado
- Versão visível (`v*.*.*` do `package.json`) abaixo do "by: efcsys" → https://www.efcsys.com
- Página 404 e tela de erro próprias (arcano invertido) e `offline.html`
- Página de atualização: aviso de versão nova do PWA com "Atualizar agora" / "Depois" (teste com `?atualizacao=1`)
- Sem login nem banco: não há Administrador Master neste app.
- A cada publicação: subir a versão no `package.json` (o cache do PWA troca junto).

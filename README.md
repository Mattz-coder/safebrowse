# 🔒 SafeBrowse PWA — Navegador Restrito com Bloqueio Total

Navegador controlado que só permite acessar sites autorizados.
Funciona em PC, tablet e celular. **Ninguém sai sem o PIN.**

---

## 🛡️ Sistema de Bloqueio

Quando o PIN e o Bloqueio Total estão ativados:

- **ESC bloqueado** → exibe tela de PIN ao invés de sair do fullscreen
- **Alt+F4, Ctrl+W, Ctrl+T, F11, F12** → todos bloqueados
- **Botão direito** → bloqueado
- **Fechar aba/navegador** → mensagem de confirmação impedindo saída
- **Sair do fullscreen** → tela de PIN aparece automaticamente
- **Trocar de app/aba** → tenta recuperar o foco automaticamente
- **DevTools (Ctrl+Shift+I)** → bloqueado
- **Tela sempre ligada** → Wake Lock ativado
- **Tela cheia automática** → entra em fullscreen no primeiro toque

### Para sair do bloqueio:
1. Toque no botão 🚪 (sair) no cabeçalho
2. Digite o PIN
3. O app desbloqueia e sai do fullscreen

### Para acessar configurações:
1. Toque em ⚙️
2. Digite o PIN
3. Ao fechar as configurações, o bloqueio reativa automaticamente

---

## 🚀 Como Usar

### Teste local
```bash
node server.js
# Abra http://localhost:3000
```

### Hospedar (necessário HTTPS para instalar como PWA)

**Vercel (mais fácil):**
```bash
npm install -g vercel
cd safebrowse-pwa
vercel
```

**Netlify:**
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=.
```

---

## 📱 Instalar nos Dispositivos

### PC (Chrome/Edge)
1. Abra o link hospedado
2. Clique no ícone de instalar na barra de endereços
3. O app abre em tela cheia sem barras do navegador

### Tablet Android
1. Abra no Chrome → banner "Instalar" aparece → toque Instalar
2. Para bloqueio total: Configurações → Segurança → Fixar tela (Screen Pinning)

### iPad
1. Abra no Safari → Compartilhar → Adicionar à Tela de Início
2. Para bloqueio total: Configurações → Acessibilidade → Acesso Guiado → Ativar
3. Abra o SafeBrowse, pressione botão lateral 3x para travar

---

## ⚙️ Primeira Configuração

1. Abra o app
2. Toque em ⚙️ (configurações)
3. Adicione os sites desejados
4. Na seção **Segurança — PIN**: defina um PIN (mínimo 4 dígitos)
5. Na seção **Segurança — Bloqueio**: ative o **Bloqueio Total**
6. Toque em **Concluído**
7. O app entra em modo bloqueado automaticamente

A partir desse momento, todas as ações (sair, configurar, sair do fullscreen)
exigem o PIN.

---

## 🗂️ Arquivos

```
safebrowse-pwa/
├── index.html       # Página principal
├── styles.css       # Estilos
├── app.js           # Lógica + sistema de bloqueio
├── sw.js            # Service Worker (offline)
├── manifest.json    # PWA manifest
├── server.js        # Servidor local
└── icons/
    ├── icon-192.png
    └── icon-512.png
```

---

## ⚠️ Limitações

Nenhuma PWA consegue bloquear 100% no nível do sistema operacional (só apps nativos fazem isso).
O bloqueio funciona dentro do navegador/app. Para reforçar:

| Plataforma | Reforço extra |
|------------|---------------|
| **Windows** | Abrir com `chrome.exe --kiosk URL` |
| **Android** | Screen Pinning ou MDM |
| **iPad** | Acesso Guiado |
| **Chromebook** | Modo quiosque nativo |

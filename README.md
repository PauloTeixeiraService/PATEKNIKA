# Pateknika - Relatório de Assistência Técnica


Aplicação única, moderna e ultra-leve desenvolvida para geração de relatórios de assistência técnica da **Pateknika** e envio aos clientes.


Totalmente compatível com **GitHub Pages** (100% estático, sem necessidade de servidores Node.js ou Vercel ativos).

---

## 🚀 Funcionalidades

1. **Preenchimento Interativo do Relatório:**
   - **Cliente:** Nome, NIF, E-Mail, Morada.
   - **Equipamento:** Tipologia (CNC, Lixadora, etc.), Marca, Modelo, Matrícula.
   - **Solicitação de Assistência:** Requerente, Via (Telefone, E-mail, Pessoalmente), Descrição do Pedido.
   - **Serviços Efetuados:** Descrição detalhada dos trabalhos, Estado operacional da máquina (Sim/Não/Condicionalmente), Serviços pendentes.
   - **Materiais:** Material aplicado no momento e material a orçamentar.
   - **Validações:** Nome do responsável e data de validação.
   - **Registo de Tempos & Deslocações:** Tabela dinâmica de apontamento de intervenções (Data, Hora Início, Hora Fim, Cálculo automático de Horas, Km Ida, Km Volta, Linha de Totais).
   - **Observações:** Campo para notas e avisos complementares.

2. **Ações Rápidas (Barra Lateral):**
   - 🗑️ **Limpar:** Reinicia os campos para um novo relatório.
   - 💾 **Guardar Rascunho:** Salva os dados no navegador (LocalStorage) para não perder trabalho.
   - 📂 **Carregar Rascunho:** Restaura o rascunho salvo anteriormente.
   - 👁️ **Pré-visualizar PDF:** Permite inspecionar o PDF gerado diretamente em tela cheia antes de enviar ou imprimir.
   - 📄 **Download PDF:** Descarrega o PDF oficial formatado e com o logótipo e contactos oficiais da Pateknika.
   - ✉️ **Enviar por E-mail:**
     - Envia automaticamente com anexo através do **EmailJS** (configurável em 1 clique).
     - Ou, em modo nativo/sem configuração, descarrega o PDF e abre a aplicação de correio eletrónico (Outlook / Gmail) com o destinatário, assunto e mensagem preenchidos.
   - ⚙️ **Definições:** Configura chaves do EmailJS e e-mail de notificação (CC técnico).

---

## 🛠️ Como Executar Localmente

```bash
# 1. Entrar na pasta do projeto
cd pateknika-app

# 2. Instalar dependências
npm install

# 3. Iniciar servidor de desenvolvimento
npm run dev
```

---

## 🌐 Publicação no GitHub Pages

Para publicar este projeto no GitHub Pages:

1. Suba esta pasta para um repositório no GitHub.
2. No repositório, vá a **Settings** > **Pages**.
3. Em **Source**, selecione **GitHub Actions**.
4. Utilize o workflow `.github/workflows/deploy.yml` incluído neste repositório. Cada `push` na branch `main` construirá e publicará a aplicação automaticamente!

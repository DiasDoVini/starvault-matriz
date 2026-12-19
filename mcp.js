// The download page of the MCP: what it does, the packages and how to install each one.
"use strict";

const PACK = "mcp/download/starvault-mcp-1.0.0.tgz"; // for npx; its name changes with the version (see tools/pack_mcp.mjs)
const DESKTOP = [
  { os: "win", name: "Windows", file: "mcp/download/starvault-windows.mcpb", mb: 16 },
  { os: "mac", name: "Mac", file: "mcp/download/starvault-mac.mcpb", mb: 28 },
];
const address = new URL(PACK, location.href).href;
const COMMANDS = { claude: `claude mcp add --scope user starvault -- npx -y ${address}`, codex: `codex mcp add starvault -- npx -y ${address}` };

Object.assign(WTEXT.pt, {
  mcpTitle: "StarVault — MCP",
  mcpFooter: "Página de fã, não oficial. Os valores são aproximados.",
  mcpHead: "Use o StarVault conversando com uma IA",
  mcpLead: "O MCP dá ao Claude, ao Codex e a outros assistentes as ferramentas desta página. Você pergunta, ele faz as contas no seu computador e responde com números, links e imagens.",
  mcpAsk: "O que dá para pedir",
  mcpAsks: ["Quem ganha, Kali ou Caleo, no nível 12? E com quais cartas a Caleo vira a luta?", "Faça uma tabela de golpes até matar dos nossos cinco contra os cinco deles.", "Monte uma jogada: Kali pega o artefato laranja e Marte segura a torre de visão. Faça uma animação.", "Quanto tempo cada personagem leva da base azul até o Titã?"],
  mcpDesk: "Claude no computador",
  mcpDeskHow: ["Baixe o arquivo do seu sistema.", "Abra o arquivo. O Claude mostra a instalação. Se ele não abrir, arraste o arquivo para Configurações › Extensões.", "Clique em Instalar e faça uma pergunta sobre o jogo."],
  mcpGet: "Baixar para {os}",
  mcpPhone: "A instalação é feita no computador. Abra esta página por lá.",
  mcpCli: "Claude Code e Codex",
  mcpCliHow: "Precisa do Node.js 20 ou mais novo. Copie o comando e rode no terminal.",
  mcpOther: "Outros programas que aceitam MCP",
  mcpOtherHow: "Cadastre um servidor local (stdio) com este comando:",
  mcpCopy: "Copiar",
  mcpCopied: "Comando copiado",
  mcpNoCopy: "Não deu para copiar. Selecione o texto e copie.",
  mcpSafe: "O que ele faz no seu computador",
  mcpSafeList: ["Baixa o código e os dados desta página e roda tudo no seu computador. Quando a página muda, as ferramentas mudam junto, sem instalar de novo.", "Guarda uma cópia para funcionar sem internet e salva as imagens que você pedir em Imagens/StarVault.", "Não envia nada sobre você nem sobre suas conversas, e não pede conta."],
});
Object.assign(WTEXT.en, {
  mcpTitle: "StarVault — MCP",
  mcpFooter: "Unofficial fan page. Values are approximate.",
  mcpHead: "Use StarVault by talking to an AI",
  mcpLead: "The MCP gives Claude, Codex and other assistants the tools of this page. You ask, it does the math on your computer and answers with numbers, links and pictures.",
  mcpAsk: "What you can ask",
  mcpAsks: ["Who wins at level 12, Kali or Caleo? Which cards would turn the fight for Caleo?", "Make a hits-to-kill table of our five against their five.", "Set up a play: Kali takes the orange artifact while Mars holds the vision tower. Animate it.", "How long does each hero take from the blue base to the Titan?"],
  mcpDesk: "Claude on your computer",
  mcpDeskHow: ["Download the file for your system.", "Open the file. Claude shows the installation. If it doesn't open, drag the file into Settings › Extensions.", "Click Install and ask something about the game."],
  mcpGet: "Download for {os}",
  mcpPhone: "It is installed on a computer. Open this page there.",
  mcpCli: "Claude Code and Codex",
  mcpCliHow: "Needs Node.js 20 or newer. Copy the command and run it in a terminal.",
  mcpOther: "Other programs that take MCP",
  mcpOtherHow: "Add a local (stdio) server with this command:",
  mcpCopy: "Copy",
  mcpCopied: "Command copied",
  mcpNoCopy: "Could not copy. Select the text and copy it.",
  mcpSafe: "What it does on your computer",
  mcpSafeList: ["It downloads this page's code and data and runs everything on your computer. When the page changes, the tools change with it, without installing again.", "It keeps a copy to work without internet and saves the pictures you ask for in Pictures/StarVault.", "It sends nothing about you or your conversations, and needs no account."],
});

const onPhone = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
const mine = /Mac/i.test(navigator.userAgent) ? "mac" : "win";

function drawPage() {
  const t = X();
  const list = (items, tag) => `<${tag}>${items.map((x) => `<li>${esc(x)}</li>`).join("")}</${tag}>`;
  const command = (name, text) => `<div class="mcmd">${name ? `<b>${name}</b>` : ""}<code>${esc(text)}</code><button class="small" data-copy="${esc(text)}">${t.mcpCopy}</button></div>`;
  const get = DESKTOP.map((d) => `<a class="btn${d.os === mine && !onPhone ? " go" : ""}" href="${d.file}" download>${esc(put(t.mcpGet, { os: d.name }))} <span>${d.mb} MB</span></a>`).join("");
  $("page").innerHTML = `<h1>${t.mcpHead}</h1><p class="lead">${t.mcpLead}</p>
  <section class="panel"><h2>${t.mcpDesk}</h2><div class="mget">${get}</div>${onPhone ? `<p class="hint">${t.mcpPhone}</p>` : ""}${list(t.mcpDeskHow, "ol")}</section>
  <section class="panel"><h2>${t.mcpCli}</h2><p>${t.mcpCliHow}</p>${command("Claude Code", COMMANDS.claude)}${command("Codex", COMMANDS.codex)}<details><summary>${t.mcpOther}</summary><p>${t.mcpOtherHow}</p>${command("", `npx -y ${address}`)}</details></section>
  <section class="panel"><h2>${t.mcpAsk}</h2>${list(t.mcpAsks, "ul")}</section>
  <section class="panel"><h2>${t.mcpSafe}</h2>${list(t.mcpSafeList, "ul")}</section>`;
}

$("page").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-copy]");
  if (!b) return;
  try {
    await navigator.clipboard.writeText(b.dataset.copy);
    note(X().mcpCopied);
  } catch (err) {
    note(X().mcpNoCopy);
  }
});
startWiki("mcp", drawPage);

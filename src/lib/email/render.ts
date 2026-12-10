// Layout dos e-mails transacionais (pt-BR, acessível, marca BORA) com a ideia de passaporte:
// capa azul com a logo, uma "página" do Boston Passport com carimbo da etapa e a faixa de leitura (MRZ) no pé.
// Só tabelas e estilo inline (Gmail, Outlook, Apple Mail). Sem imagem, o e-mail continua legível.
// Variáveis {{chave}} sempre escapadas. Texto simples também é gerado.

export type TemplateRow = { key: string; subject: string; preheader: string | null; body: string; cta_label: string | null; cta_path: string | null };

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function fill(text: string, vars: Record<string, unknown>, escape: boolean) {
  return text.replace(/\{\{\s*([a-z_]+)\s*\}\}/g, (_, k: string) => {
    const v = vars[k];
    const s = v === null || v === undefined ? "" : String(v);
    return escape ? esc(s) : s;
  });
}

// Paleta do site (globals.css).
const C = { night: "#071c3c", night2: "#0b2a55", blue: "#2c5ba8", volt: "#ceff00", signal: "#ffd200", paper: "#f4f2ec", paper2: "#e9e5da", ink: "#0a1324", text: "#22304a", mist: "#64748b", green: "#1f9d55", red: "#d6453d" };

// Carimbo de cada etapa: o que está escrito, a cor e a "seção" do passaporte.
type Stamp = { label: string; color: string; section: string };
const STAMPS: Record<string, Stamp> = {
  account_created: { label: "Passport emitido", color: C.blue, section: "Emissão" },
  application_submitted: { label: "Candidatura enviada", color: C.blue, section: "Candidatura" },
  application_under_review: { label: "Em análise", color: "#b7791f", section: "Candidatura" },
  document_requested: { label: "Documento pendente", color: C.red, section: "Candidatura" },
  technical_decision: { label: "Parecer técnico", color: C.green, section: "Avaliação" },
  enrollment_guidance: { label: "Matrícula", color: C.green, section: "Jornada" },
  cycle_joined: { label: "Ciclo iniciado", color: C.green, section: "Jornada" },
  next_invite: { label: "Convite NEXT", color: "#7c3aed", section: "NEXT" },
  test_scheduled: { label: "Teste marcado", color: C.blue, section: "Testes" },
  reassessment_scheduled: { label: "Reavaliação", color: "#b7791f", section: "Avaliação" },
  benefit_issued: { label: "Benefício liberado", color: "#c2410c", section: "Benefícios" },
  benefit_redeemed: { label: "Benefício usado", color: "#c2410c", section: "Benefícios" },
};
const DEFAULT_STAMP: Stamp = { label: "Road to Boston", color: C.blue, section: "Passport" };

// Faixa de leitura do passaporte (MRZ): só letras, números e "<".
function mrz(name: string, passport: string) {
  const clean = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z0-9]+/g, "<");
  const l1 = `P<BRA<BORA<${clean(name || "ATLETA")}<<ROAD<TO<BOSTON<2028`.padEnd(44, "<").slice(0, 44);
  const l2 = `${clean(passport || "RTB2028")}<<BOS<<20280417<<LIMA<RIO<POA`.padEnd(44, "<").slice(0, 44);
  return `${esc(l1)}<br>${esc(l2)}`;
}

export function renderEmail(t: TemplateRow, vars: Record<string, unknown>, siteUrl: string) {
  const subject = fill(t.subject, vars, false).replace(/[\r\n]+/g, " ").slice(0, 160);
  const preheader = t.preheader ? fill(t.preheader, vars, true) : "";
  const paragraphs = t.body.replace(/\\n/g, "\n").split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const ctaUrl = t.cta_path ? new URL(t.cta_path, siteUrl).toString() : null;
  const base = siteUrl.replace(/\/$/, "");
  const stamp = STAMPS[t.key] ?? DEFAULT_STAMP;
  const name = vars.first_name ? String(vars.first_name) : "";
  const passport = vars.passport_number ? String(vars.passport_number) : "";
  const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Arial,sans-serif";
  const mono = "'SFMono-Regular',Menlo,Consolas,'Courier New',monospace";

  const html = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:${C.night};font-family:${font};color:${C.ink}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.night}"><tr><td align="center" style="padding:28px 12px 36px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px">

<!-- Capa -->
<tr><td style="padding:4px 6px 22px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
    <td valign="middle"><a href="${esc(base)}" style="text-decoration:none"><img src="${esc(base)}/brand/bora-logo-white.png" width="110" height="28" alt="BORA" style="display:block;border:0;width:110px;height:auto;color:#ffffff;font-weight:800;font-size:22px"></a></td>
    <td valign="middle" align="right" style="font-family:${mono};font-size:11px;letter-spacing:2px;color:${C.volt};text-transform:uppercase;font-weight:700">Boston Passport</td>
  </tr></table>
</td></tr>

<!-- Faixa de rota -->
<tr><td style="background:${C.volt};border-radius:14px 14px 0 0;padding:12px 24px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
    <td style="font-family:${mono};font-size:11px;letter-spacing:2px;font-weight:800;color:${C.night};text-transform:uppercase">Road to Boston 2028</td>
    <td align="right" style="font-family:${mono};font-size:11px;letter-spacing:1px;font-weight:700;color:${C.night}">LIM ✈ RIO ✈ POA ✈ BOS</td>
  </tr></table>
</td></tr>

<!-- Página do passaporte -->
<tr><td style="background:${C.paper};padding:0">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.paper};background-image:repeating-linear-gradient(135deg,rgba(11,42,85,.035) 0 2px,transparent 2px 14px)"><tr><td style="padding:26px 24px 10px">

    <!-- Seção + carimbo -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td valign="top" style="padding-right:12px">
        <p style="margin:0 0 6px;font-family:${mono};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${C.mist}">Página · ${esc(stamp.section)}</p>
        <h1 style="margin:0;font-size:24px;line-height:1.25;color:${C.night};font-weight:800">${esc(subject)}</h1>
      </td>
      <td valign="top" align="right" width="118">
        <table role="presentation" cellpadding="0" cellspacing="0" style="border:3px double ${stamp.color};border-radius:60px;transform:rotate(-8deg)"><tr>
          <td align="center" style="width:96px;height:96px;padding:6px;font-family:${mono};color:${stamp.color};text-transform:uppercase">
            <div style="font-size:9px;letter-spacing:1px;font-weight:700">BORA · RTB</div>
            <div style="font-size:12px;line-height:1.15;font-weight:800;margin:4px 0">${esc(stamp.label)}</div>
            <div style="font-size:9px;letter-spacing:1px;font-weight:700">★ 2028 ★</div>
          </td></tr></table>
      </td>
    </tr></table>

    ${name || passport ? `<!-- Dados do titular -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0 4px;border-top:1px dashed ${C.paper2};border-bottom:1px dashed ${C.paper2}"><tr>
      ${name ? `<td style="padding:10px 0"><div style="font-family:${mono};font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:${C.mist}">Titular</div><div style="font-size:15px;font-weight:700;color:${C.ink}">${esc(name)}</div></td>` : ""}
      ${passport ? `<td align="right" style="padding:10px 0"><div style="font-family:${mono};font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:${C.mist}">Nº do Passport</div><div style="font-family:${mono};font-size:15px;font-weight:700;color:${C.blue}">${esc(passport)}</div></td>` : ""}
    </tr></table>` : ""}

  </td></tr></table>
</td></tr>

<!-- Mensagem -->
<tr><td style="background:#ffffff;padding:24px 24px 8px;border-left:6px solid ${stamp.color}">
${paragraphs.map((p) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.65;color:${C.text}">${fill(esc(p), vars, true).replace(/\n/g, "<br>")}</p>`).join("\n")}
${ctaUrl && t.cta_label ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 18px"><tr><td style="background:${C.volt};border-radius:10px;box-shadow:0 3px 0 ${C.night}">
<a href="${esc(ctaUrl)}" style="display:inline-block;padding:15px 26px;font-size:16px;font-weight:800;color:${C.night};text-decoration:none">${esc(t.cta_label)} →</a></td></tr></table>` : `<div style="height:10px"></div>`}
</td></tr>

<!-- Faixa de leitura (MRZ) -->
<tr><td style="background:${C.paper2};padding:14px 24px;border-radius:0 0 14px 14px">
  <p style="margin:0;font-family:${mono};font-size:11px;line-height:1.55;letter-spacing:1.5px;color:${C.night2};word-break:break-all" aria-hidden="true">${mrz(name, passport)}</p>
</td></tr>

<!-- Rodapé -->
<tr><td align="center" style="padding:24px 18px 0">
  <img src="${esc(base)}/brand/bora-symbol-white.png" width="22" height="28" alt="" style="display:block;border:0;width:22px;height:auto;margin:0 auto 12px;opacity:.85">
  <p style="margin:0 0 6px;font-size:12px;line-height:1.6;color:#a9b4c6">Projeto independente da BORA Assessoria. Não afiliado nem endossado pela Boston Athletic Association.</p>
  <p style="margin:0;font-size:12px;line-height:1.6;color:#8392a8">Você recebe este e-mail porque tem um Boston Passport. <a href="${esc(base)}/passport" style="color:${C.volt};text-decoration:underline">Abrir meu Passport</a></p>
</td></tr>

</table></td></tr></table></body></html>`;
  const text = [subject, "", ...paragraphs.map((p) => fill(p, vars, false)), ctaUrl && t.cta_label ? `${t.cta_label}: ${ctaUrl}` : "", "",
    "Projeto independente da BORA Assessoria. Não afiliado nem endossado pela Boston Athletic Association."].join("\n");
  return { subject, html, text };
}

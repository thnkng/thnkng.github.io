/*
 * Configuração do site Thinkng — o ÚNICO lugar com IDs e URLs de serviços externos.
 * O site é estático: nada aqui é segredo. Não coloque chaves privadas neste arquivo.
 */
window.THINKNG_CONFIG = {
  // Formulário no Formspree (https://formspree.io).
  // Todos os formulários do site (contato, materiais e resultado da autoavaliação) usam este endpoint;
  // o campo "origem" diz de qual formulário veio cada envio.
  formEndpoint: "https://formspree.io/f/xjywzjaw",

  // Link da agenda (Calendly).
  // É só um link: nenhum script de terceiro é carregado no site.
  agendaUrl: "https://calendly.com/camilo-thinkng/30min",

  // E-mail exibido como alternativa aos formulários.
  email: "hello@thinkng.co",

  // Página para onde o formulário redireciona quando o JavaScript está desligado.
  // Observação: o redirecionamento (_next) pode exigir plano pago no Formspree.
  thanksUrl: "https://www.thinkng.co/obrigado/",

  // TODO (opcional): analytics. Vazio = nenhum script de analytics é carregado.
  // Exemplo: { provider: "plausible", domain: "thinkng.co", src: "/statics/vendor/..." }
  analytics: null,

  // Materiais liberados depois do e-mail.
  // arquivo: null = ainda sem PDF; o visitante recebe a mensagem de que o material será enviado por e-mail.
  materiais: {
    "agentic-sdlc": {
      titulo: "Agentic SDLC",
      // TODO: adicionar o PDF em assets/materiais/agentic-sdlc.pdf (ou ajustar o nome aqui).
      arquivo: "/assets/materiais/agentic-sdlc.pdf",
    },
    "ai-first": {
      titulo: "AI-first",
      // TODO: adicionar o PDF do framework AI-first e informar o caminho.
      arquivo: null,
    },
    "private-ai": {
      titulo: "Private AI",
      // TODO: adicionar o PDF do framework Private AI e informar o caminho.
      arquivo: null,
    },
    "arquiteturas-referencia": {
      titulo: "Arquiteturas de referência",
      // TODO: definir o conteúdo e o PDF das arquiteturas de referência.
      arquivo: null,
    },
  },
};

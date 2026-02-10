export type Approach = 'tecnica' | 'humana';

/** Um template de email: uma situação com duas variantes (técnica e humana). */
export interface EmailTemplate {
  id: string;
  label: string;
  tecnica: string;
  humana: string;
}

/** Lista padrão de templates (low-code: edite aqui para alterar os iniciais). */
export const DEFAULT_EMAIL_TEMPLATES: EmailTemplate[] = [
  {
    id: 'atraso',
    label: 'Atraso/Problema no Sistema',
    tecnica:
      'Prezado(a) {nome}, identificamos uma instabilidade na camada de {problema} que afetou o processamento da sua solicitação. Nossa equipe de engenharia já aplicou o patch de correção e estamos monitorando a estabilidade do serviço. Estimamos a normalização completa em até [Prazo]. Protocolo: [ID-Ticket].',
    humana:
      'Oi, {nome}! Tudo bem? Poxa, sinto muito que você esteja passando por essa dificuldade com {problema}. Sei o quanto isso atrapalha o seu dia. Já avisei o pessoal aqui e estamos fazendo de tudo para resolver o quanto antes para você. Te aviso assim que tiver novidades, tá bom? Um abraço!',
  },
  {
    id: 'resolvido',
    label: 'Resolução',
    tecnica:
      'Olá {nome}, informamos que a manutenção do módulo {problema} foi concluída com sucesso. Realizamos os testes de integração e o acesso está restabelecido. Caso o comportamento persista, recomendamos a limpeza do cache do navegador ou o uso de uma janela anônima.',
    humana:
      'Oi de novo, {nome}! Boas notícias: conseguimos resolver aquilo que você nos relatou! 🎉 Agora você já pode usar o sistema tranquilamente. Muito obrigado pela paciência e por estar com a gente. Se precisar de qualquer outra coisa, é só me chamar!',
  },
  {
    id: 'agradecimento',
    label: 'Agradecimento',
    tecnica:
      'Prezado(a) {nome}, agradecemos pelo contato e pelo retorno referente a {problema}. Sua contribuição é fundamental para aprimorarmos nossos processos. Ficamos à disposição para qualquer esclarecimento adicional.',
    humana:
      'Oi, {nome}! Só passando para agradecer de coração pelo seu retorno sobre {problema}. Isso ajuda muito a gente a melhorar. Qualquer coisa, pode contar conosco! Um abraço.',
  },
  {
    id: 'erro_sistema',
    label: 'Erro de sistema',
    tecnica:
      'Prezado(a) {nome}, registramos a ocorrência relacionada a {problema}. Nossa equipe técnica foi acionada e está analisando os logs. O incidente foi catalogado sob o protocolo [ID-Ticket]. Previsão de retorno: [Prazo]. Mantemos você informado(a).',
    humana:
      'Oi, {nome}! Que chato você ter passado por isso com {problema}. Já registrei aqui e o time técnico está olhando. Assim que tivermos novidades, te aviso na hora. Obrigado pela paciência!',
  },
  {
    id: 'atraso_entrega',
    label: 'Atraso na entrega',
    tecnica:
      'Prezado(a) {nome}, informamos que houve um atraso no processamento de {problema}. As causas estão sendo tratadas e a entrega está prevista para [Prazo]. Protocolo de acompanhamento: [ID-Ticket]. Pedimos desculpas pelo inconveniente.',
    humana:
      'Oi, {nome}! Sinto muito pelo atraso com {problema}. Estamos correndo para resolver e te avisar assim que estiver tudo certo. Obrigado por entender! Qualquer dúvida, é só chamar.',
  },
  {
    id: 'reclamacao_recebida',
    label: 'Reclamação recebida',
    tecnica:
      'Prezado(a) {nome}, confirmamos o recebimento da sua manifestação sobre {problema}. O protocolo [ID-Ticket] foi aberto e sua solicitação está em análise. Retorno previsto em até [Prazo]. Agradecemos a comunicação.',
    humana:
      'Oi, {nome}! Recebemos sua mensagem sobre {problema} e levo a sério. Já anotei tudo e estamos vendo o que fazer. Em breve te dou um retorno. Obrigado por nos avisar.',
  },
  {
    id: 'solicitacao_info',
    label: 'Solicitação de informação',
    tecnica:
      'Prezado(a) {nome}, em resposta à sua solicitação sobre {problema}, segue a informação solicitada. Caso necessite de detalhes adicionais, permanecemos à disposição. Protocolo: [ID-Ticket].',
    humana:
      'Oi, {nome}! Segue o que você pediu sobre {problema}. Se precisar de mais alguma coisa, é só responder esse e-mail. Estamos à disposição!',
  },
  {
    id: 'follow_up',
    label: 'Follow-up / Acompanhamento',
    tecnica:
      'Prezado(a) {nome}, entramos em contato para acompanhar o andamento de {problema}. Caso já tenha sido resolvido, por favor desconsidere. Em caso contrário, seguimos à disposição para apoio. Protocolo: [ID-Ticket].',
    humana:
      'Oi, {nome}! Só dando uma olhada para saber se já deu tudo certo com {problema}. Se já estiver resolvido, pode ignorar. Se ainda precisar de algo, estou por aqui!',
  },
];

/** Placeholders suportados: {nome}, {problema}, [Prazo], [ID-Ticket]. */
export function composeEmail(
  nome: string,
  problema: string,
  templateText: string,
  prazo?: string,
  idTicket?: string
): string {
  let text = templateText;
  text = text.replace(/\{nome\}/g, nome.trim() || '[Nome]');
  text = text.replace(/\{problema\}/g, problema.trim() || '[Problema]');
  if (prazo !== undefined && prazo.trim() !== '') {
    text = text.replace(/\[Prazo\]/g, prazo.trim());
  }
  if (idTicket !== undefined && idTicket.trim() !== '') {
    const id = idTicket.trim();
    const withHash = id.startsWith('#') ? id : `#${id}`;
    text = text.replace(/\[ID-Ticket\]/g, withHash);
  }
  return text;
}

/** Converte horas em texto de prazo: horas → dias → meses → anos. */
export function formatPrazoFromHours(hours: number): string {
  if (!Number.isFinite(hours) || hours <= 0) return '';
  const h = Math.round(hours);
  if (h < 24) return h === 1 ? '1 hora' : `${h} horas`;
  if (h < 24 * 30) {
    const days = Math.round(h / 24);
    return days === 1 ? '1 dia' : `${days} dias`;
  }
  if (h < 24 * 30 * 12) {
    const months = Math.round(h / (24 * 30));
    return months === 1 ? '1 mês' : `${months} meses`;
  }
  const years = Math.round(h / (24 * 30 * 12));
  return years === 1 ? '1 ano' : `${years} anos`;
}

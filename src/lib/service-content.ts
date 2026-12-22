import { z } from "zod";

export const sectionLayouts = {
  texto: "Texto corrido",
  cartoes: "Cartões",
  etapas: "Etapas numeradas",
  lista: "Lista de itens",
  perguntas: "Perguntas e respostas",
  destaque: "Bloco em destaque",
} as const;
export type SectionLayout = keyof typeof sectionLayouts;

export const pageContentSchema = z.object({
  headline: z.string().max(200),
  subtitle: z.string().max(500),
  sections: z
    .array(
      z.object({
        layout: z.enum(["texto", "cartoes", "etapas", "lista", "perguntas", "destaque"]),
        title: z.string().max(200),
        text: z.string().max(5000),
        items: z.string().max(5000),
      }),
    )
    .max(12, "Use no máximo 12 seções."),
  extra: z.string().max(3000),
  closingTitle: z.string().max(200),
  closingText: z.string().max(1000),
});
export type PageContent = z.infer<typeof pageContentSchema>;
export type PageSection = PageContent["sections"][number];

const s = (layout: SectionLayout, title: string, text: string, items: string[] = []): PageSection => ({ layout, title, text, items: items.join("\n") });
const page = (headline: string, subtitle: string, sections: PageSection[], closingTitle: string, closingText: string, extra = ""): PageContent => ({ headline, subtitle, sections, closingTitle, closingText, extra });

/** Textos iniciais, usados enquanto o serviço não tiver conteúdo salvo no painel. */
export const defaultContent: Record<string, PageContent> = {
  "fiscal-e-tributario": page(
    "Obrigações fiscais acompanhadas mês a mês",
    "Escrituração, apuração de tributos e entrega de declarações com informações organizadas.",
    [
      s("cartoes", "O que movimenta o fiscal da sua empresa", "", [
        "Escrituração fiscal | Registro das notas de entrada e saída e dos serviços prestados e tomados.",
        "Apuração de tributos | Cálculo dos valores devidos conforme o regime da empresa e emissão das guias.",
        "Obrigações acessórias | Preparação e transmissão das declarações e arquivos exigidos pelo fisco.",
        "Pendências | Verificação de avisos, divergências e débitos, com orientação para regularizar.",
      ]),
      s("texto", "Um documento errado afeta toda a apuração", "A classificação de um produto, o código de uma operação ou uma nota não registrada podem alterar o imposto calculado.\n\nPor isso, a rotina começa na conferência dos documentos que a empresa emite e recebe."),
      s("lista", "O que pedimos à sua empresa", "Com estes itens em dia, o fechamento do mês flui melhor.", ["Notas fiscais emitidas e recebidas", "Extratos e relatórios de vendas", "Comprovantes de tributos pagos", "Avisos sobre mudanças de atividade ou de operação"]),
    ],
    "Quer revisar a sua rotina fiscal?",
    "Conte como sua empresa emite e organiza as notas hoje. A partir daí indicamos os próximos passos.",
    "A Reforma Tributária sobre o consumo está em fase de transição. Vale acompanhar o que muda nos documentos fiscais e sistemas da empresa.",
  ),
  "departamento-pessoal": page(
    "Da admissão ao desligamento, a rotina da sua equipe em ordem",
    "Folha de pagamento, férias, registros e obrigações trabalhistas.",
    [
      s("etapas", "O ciclo de cada colaborador", "", [
        "Admissão | Conferência de documentos, contrato e registro no eSocial antes do início das atividades.",
        "Folha de pagamento | Salários, horas extras, adicionais, descontos, encargos e holerites.",
        "Férias e 13º | Controle de períodos, programação e cálculo dos pagamentos.",
        "Desligamento | Cálculo das verbas rescisórias, documentos e comunicações dentro do prazo legal.",
      ]),
      s("perguntas", "Dúvidas comuns de quem contrata", "", [
        "Posso combinar o início e registrar depois? | Não. O registro deve ser feito antes de a pessoa começar a trabalhar.",
        "Quando as férias são pagas? | Até dois dias antes do início do período de descanso.",
        "Qual o prazo para pagar a rescisão? | Em regra, até dez dias contados do término do contrato.",
      ]),
      s("destaque", "Informação no prazo evita retrabalho", "Faltas, horas extras, atestados e alterações salariais precisam chegar antes do fechamento da folha."),
    ],
    "Vai contratar ou reorganizar a folha?",
    "Informe quantas pessoas trabalham na empresa e o que mais gera dúvida na rotina.",
    "Convenções coletivas podem trazer regras próprias para cada categoria e precisam ser consideradas.",
  ),
  "abertura-e-regularizacao": page(
    "Sua empresa formalizada, do planejamento ao funcionamento",
    "Abertura, alterações cadastrais e regularização de pendências.",
    [
      s("etapas", "O caminho para abrir uma empresa", "A ordem e os prazos variam conforme a cidade e a atividade.", [
        "Entender o negócio | Atividades, sócios, local de funcionamento e previsão de faturamento.",
        "Definir o formato | Natureza jurídica, códigos de atividade (CNAE) e regime tributário.",
        "Registrar | Ato constitutivo na Junta Comercial ou cartório e obtenção do CNPJ.",
        "Liberar o funcionamento | Inscrições, licenças e alvarás aplicáveis.",
      ]),
      s("lista", "Documentos para começar", "A relação final depende do tipo de empresa.", ["Documento de identificação e CPF dos sócios", "Comprovante de residência", "Endereço e inscrição do imóvel onde a empresa vai funcionar", "Descrição das atividades pretendidas"]),
      s("cartoes", "Sua empresa já existe?", "", ["Alteração contratual | Mudança de endereço, sócios, atividades ou capital.", "Regularização | Levantamento de pendências cadastrais e declarações em atraso.", "Encerramento | Baixa nos órgãos competentes e conferência das obrigações finais."]),
    ],
    "Tem uma ideia ou uma pendência para resolver?",
    "Descreva a atividade e a cidade onde pretende atuar.",
  ),
  "imposto-de-renda": page(
    "Sua declaração preparada com documentos conferidos",
    "Apoio à pessoa física na organização, preenchimento e acompanhamento do imposto de renda.",
    [
      s("perguntas", "Antes de declarar", "", [
        "Preciso declarar? | A Receita Federal define os critérios a cada ano, considerando renda, bens, investimentos e outras situações. Verificamos o seu caso.",
        "Modelo simplificado ou completo? | Depende das despesas dedutíveis. Os dois cenários podem ser comparados antes do envio.",
        "Caí na malha fina. E agora? | Analisamos a pendência apontada e orientamos a correção ou a comprovação.",
      ]),
      s("lista", "Separe seus comprovantes", "", ["Informes de rendimentos de empregadores, bancos e corretoras", "Recibos de despesas médicas e de educação", "Documentos de compra e venda de bens", "Dados dos dependentes", "Declaração do ano anterior, se houver"]),
      s("texto", "Depois do envio", "O trabalho não termina no recibo. É importante acompanhar o processamento da declaração e guardar os comprovantes pelo prazo legal."),
    ],
    "Comece pelos informes que você já tem",
    "Fale conosco para saber quais documentos faltam no seu caso.",
  ),
  "consultoria-empresarial": page(
    "Números contábeis transformados em conversa de gestão",
    "Análise das informações do negócio para apoiar decisões sobre custos, caixa e crescimento.",
    [
      s("texto", "Para quem precisa decidir", "Contratar, investir, abrir uma unidade ou rever preços são decisões que ficam mais claras quando se conhece o resultado e o caixa da empresa.\n\nA consultoria ajuda a ler essas informações e a discutir alternativas. A decisão continua sendo sua."),
      s("cartoes", "Temas que podemos analisar", "", ["Resultado | Receitas, custos, despesas e margem.", "Fluxo de caixa | Entradas, saídas e períodos de aperto.", "Estrutura de custos | Gastos fixos, variáveis e ponto de equilíbrio.", "Indicadores | Poucos números, acompanhados com regularidade."]),
      s("destaque", "Como começa", "Primeiro ouvimos a dúvida principal. Depois avaliamos quais informações existem, o que precisa ser organizado e que análise faz sentido para o momento."),
    ],
    "Qual decisão está na sua mesa?",
    "Traga a questão. Conversamos sobre as informações necessárias para analisá-la.",
  ),
  "planejamento-tributario": page(
    "Escolhas tributárias analisadas antes de serem feitas",
    "Estudo de enquadramento e de oportunidades legais para organizar os tributos.",
    [
      s("texto", "Planejar é comparar cenários", "Duas empresas com o mesmo faturamento podem ter cargas diferentes, conforme atividade, margem, folha de pagamento e perfil dos clientes.\n\nO estudo usa os dados reais da empresa para estimar o efeito de cada alternativa permitida."),
      s("cartoes", "Regimes em análise", "Nenhum deles é o melhor para todos.", ["Simples Nacional | Recolhimento unificado, com limites de faturamento e regras por atividade.", "Lucro Presumido | IRPJ e CSLL calculados sobre uma margem definida em lei.", "Lucro Real | IRPJ e CSLL calculados sobre o lucro apurado, com ajustes legais."]),
      s("etapas", "Como o estudo é conduzido", "", ["Levantamento | Faturamento, custos, folha e operações.", "Simulação | Comparação dos cenários possíveis.", "Recomendação | Apresentação das premissas, diferenças e riscos.", "Revisão | Nova análise quando o negócio ou a lei mudar."]),
      s("destaque", "Economia dentro da lei", "Nem todo estudo resulta em redução de tributos. O objetivo é escolher com fundamento e sem omitir ou simular operações."),
    ],
    "Antecipe a próxima escolha de regime",
    "A opção tem prazos e costuma valer para o ano todo. Vale estudar os números com antecedência.",
  ),
};

const isObject = (value: unknown): value is object => typeof value === "object" && value !== null && !Array.isArray(value);

/** Lê o conteúdo salvo, completando campos ausentes. Retorna null se o formato não for reconhecido. */
export function readStored(stored: unknown): PageContent | null {
  if (!isObject(stored) || !Object.keys(stored).some((key) => key in pageContentSchema.shape)) return null;
  const merged: Record<string, unknown> = { headline: "", subtitle: "", sections: [], extra: "", closingTitle: "", closingText: "", ...stored };
  const sections = merged["sections"];
  if (Array.isArray(sections)) {
    merged["sections"] = sections.map((section: unknown) => (isObject(section) ? { layout: "texto", title: "", text: "", items: "", ...section } : section));
  }
  const parsed = pageContentSchema.safeParse(merged);
  return parsed.success ? parsed.data : null;
}

/** Conteúdo salvo no painel; na falta dele, o texto inicial do serviço. */
export function resolveContent(slug: string, stored: unknown): PageContent | null {
  return readStored(stored) ?? defaultContent[slug] ?? null;
}

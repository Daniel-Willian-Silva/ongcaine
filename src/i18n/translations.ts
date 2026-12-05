import type { LanguageCode } from '../context/PreferencesContext';

export interface TranslationSchema {
  meta: {
    siteName: string;
    fullName: string;
    location: string;
    foundedText: string;
  };
  a11y: {
    skipToContent: string;
    decreaseFont: string;
    resetFont: string;
    increaseFont: string;
    toggleThemeLight: string;
    toggleThemeDark: string;
    languageLabel: string;
    navAnnouncement: string;
    openMenu: string;
    closeMenu: string;
  };
  nav: {
    home: string;
    about: string;
    projects: string;
    transparency: string;
    howToHelp: string;
    contact: string;
    admin: string;
    donateNow: string;
  };
  home: {
    heroKicker: string;
    heroTitle: string;
    heroSubtitle: string;
    heroCtaHistory: string;
    heroCtaDonate: string;
    introTitle: string;
    introText1: string;
    introText2: string;
    introHighlights: readonly { label: string; value: string }[];
    servicesKicker: string;
    servicesTitle: string;
    servicesSubtitle: string;
    servicesList: readonly { id: string; title: string; description: string }[];
    projectsKicker: string;
    projectsTitle: string;
    projectsSubtitle: string;
    projectsViewAll: string;
    impactKicker: string;
    impactTitle: string;
    impactSubtitle: string;
    impactCta: string;
    publicationsKicker: string;
    publicationsTitle: string;
    helpKicker: string;
    helpTitle: string;
    helpSubtitle: string;
    helpCta: string;
  };
  about: {
    kicker: string;
    title: string;
    subtitle: string;
    founderSectionTitle: string;
    founderStory1: string;
    founderStory2: string;
    timelineTitle: string;
    timeline: readonly { year: string; title: string; text: string }[];
    pillarsTitle: string;
    pillars: readonly { title: string; description: string }[];
    familyTitle: string;
    familyText: string;
    ctaDonate: string;
    ctaContact: string;
  };
  projects: {
    kicker: string;
    title: string;
    subtitle: string;
    filterAll: string;
    categories: Record<string, string>;
    objectiveLabel: string;
    scheduleLabel: string;
    emptyState: string;
    loading: string;
    defaultProjects: readonly {
      id: string;
      title: string;
      category: 'esporte_inclusivo' | 'neurodiversidade' | 'comunitario' | 'saude' | 'educacao';
      description: string;
      objective: string;
      schedule: string;
    }[];
  };
  transparency: {
    kicker: string;
    title: string;
    subtitle: string;
    totalRaisedLabel: string;
    confirmedCountLabel: string;
    providerLabel: string;
    destinationTitle: string;
    destinationDefault: string;
    ledgerTitle: string;
    ledgerSubtitle: string;
    ledgerEmpty: string;
    loading: string;
    privacyNotice: string;
    colDate: string;
    colMethod: string;
    colAmount: string;
    colStatus: string;
    statusConfirmed: string;
    methodStripePix: string;
    methodStaticPix: string;
  };
  howToHelp: {
    kicker: string;
    title: string;
    subtitle: string;
    pixSectionTitle: string;
    pixSectionSubtitle: string;
    waysTitle: string;
    ways: readonly {
      id: string;
      title: string;
      description: string;
      actionLabel: string;
      targetHash: string;
      externalUrl?: string;
    }[];
  };
  pix: {
    title: string;
    subtitle: string;
    selectAmount: string;
    minAmountHint: string;
    otherAmount: string;
    customPlaceholder: string;
    modeLabel: string;
    modeQr: string;
    modeKey: string;
    cpfLabel: string;
    cpfHint: string;
    donorNameLabel: string;
    donorNamePlaceholder: string;
    submitButton: string;
    submitKeyButton: string;
    generating: string;
    qrTitle: string;
    keyTitle: string;
    directKeyLabel: string;
    copyKeyButton: string;
    copiedKey: string;
    copyButton: string;
    copied: string;
    statusPendingStripe: string;
    statusPendingStatic: string;
    statusSucceeded: string;
    statusFailed: string;
    statusExpired: string;
    unconfiguredTitle: string;
    unconfiguredBody: string;
    errors: {
      invalidAmount: string;
      invalidCpf: string;
      generic: string;
    };
    newDonation: string;
  };
  contact: {
    kicker: string;
    title: string;
    subtitle: string;
    formTitle: string;
    nameLabel: string;
    phoneLabel: string;
    emailLabel: string;
    emailOptional: string;
    categoryLabel: string;
    categories: {
      alimentos: string;
      voluntariado: string;
      duvidas: string;
    };
    messageLabel: string;
    consentLabel: string;
    privacySummary: string;
    submitButton: string;
    submitting: string;
    successTitle: string;
    successBody: string;
    errorGeneric: string;
    validation: {
      name: string;
      phone: string;
      email: string;
      message: string;
      consent: string;
    };
    channelsTitle: string;
    channelsSubtitle: string;
    noEmailNotice: string;
    foodRedirectTitle: string;
    foodRedirectBody: string;
    foodRedirectCta: string;
  };
  admin: {
    title: string;
    subtitle: string;
    loginTitle: string;
    loginDescription: string;
    loginButton: string;
    loggingIn: string;
    orDivider: string;
    emailField: string;
    passwordField: string;
    nameField: string;
    emailLoginButton: string;
    signupButton: string;
    switchToSignup: string;
    switchToLogin: string;
    forgotPassword: string;
    resetSent: string;
    verifyEmailTitle: string;
    verifyEmailBody: string;
    resendVerification: string;
    verificationSent: string;
    refreshSession: string;
    unauthorizedTitle: string;
    unauthorizedBody: string;
    signOut: string;
    tabs: {
      overview: string;
      messages: string;
      donations: string;
      projects: string;
      publications: string;
      team: string;
      settings: string;
    };
    team: {
      title: string;
      subtitle: string;
      empty: string;
      grantAdmin: string;
      revokeAdmin: string;
      activeAdmin: string;
      memberRole: string;
      addTitle: string;
      uidField: string;
      emailField: string;
      addButton: string;
    };
    overview: {
      confirmedTotal: string;
      messagesCount: string;
      projectsCount: string;
      publicationsCount: string;
      recentActivity: string;
      noActivity: string;
    };
    messages: {
      title: string;
      empty: string;
      markInProgress: string;
      markResolved: string;
      deleteAction: string;
      consentYes: string;
    };
    donations: {
      title: string;
      empty: string;
      confirmPix: string;
      confirming: string;
      confirmedTag: string;
      pendingTag: string;
      maskedDoc: string;
    };
    projects: {
      title: string;
      newButton: string;
      seedDefaultsButton: string;
      titleField: string;
      objectiveField: string;
      descriptionField: string;
      categoryField: string;
      scheduleField: string;
      statusField: string;
      published: string;
      draft: string;
      save: string;
      cancel: string;
      edit: string;
      delete: string;
      publishToggle: string;
      empty: string;
    };
    publications: {
      title: string;
      newButton: string;
      titleField: string;
      contentField: string;
      categoryField: string;
      publishedField: string;
      save: string;
      cancel: string;
      edit: string;
      delete: string;
      empty: string;
      categories: {
        comunicado: string;
        evento: string;
        relatorio: string;
        campanha: string;
      };
    };
    settings: {
      title: string;
      destinationLabel: string;
      saveButton: string;
      savedMessage: string;
      authInfoTitle: string;
    };
  };
  footer: {
    description: string;
    navigationTitle: string;
    channelsTitle: string;
    privacyTitle: string;
    privacyText: string;
    copyright: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationSchema> = {
  'pt-BR': {
    meta: {
      siteName: 'ONG CAINE',
      fullName: 'Centro de Apoio e Integração de Portadores de Necessidades Especiais',
      location: 'Candeias, Jaboatão dos Guararapes · Pernambuco, Brasil',
      foundedText: 'Fundada em 7 de junho de 2000 por Onilda Pinheiro',
    },
    a11y: {
      skipToContent: 'Pular para o conteúdo principal',
      decreaseFont: 'Diminuir fonte',
      resetFont: 'Tamanho padrão da fonte',
      increaseFont: 'Aumentar fonte',
      toggleThemeLight: 'Ativar modo claro',
      toggleThemeDark: 'Ativar modo escuro',
      languageLabel: 'Idioma',
      navAnnouncement: 'Página atual:',
      openMenu: 'Abrir menu de navegação',
      closeMenu: 'Fechar menu de navegação',
    },
    nav: {
      home: 'Início',
      about: 'Sobre nós',
      projects: 'Projetos',
      transparency: 'Transparência',
      howToHelp: 'Como ajudar',
      contact: 'Contato',
      admin: 'Equipe',
      donateNow: 'Doar via Pix',
    },
    home: {
      heroKicker: 'Candeias · Jaboatão dos Guararapes · Desde 2000',
      heroTitle: 'Acolhimento, inclusão e dignidade para pessoas com deficiência, TEA e suas famílias.',
      heroSubtitle:
        'A ONG CAINE promove atendimento multidisciplinar gratuito, esporte inclusivo e defesa de direitos para crianças, jovens, adultos e idosos.',
      heroCtaHistory: 'Conheça nossa história',
      heroCtaDonate: 'Faça uma doação',
      introTitle: 'Uma trajetória nascida da vivência e do cuidado coletivo',
      introText1:
        'Fundada em 7 de junho de 2000 por Onilda Pinheiro, a ONG CAINE surgiu após os desafios enfrentados no cuidado de seu marido depois de um AVC, transformando uma luta familiar por direitos em um espaço permanente de acolhimento.',
      introText2:
        'Sem fins lucrativos, atuamos nas áreas de saúde, assistência social e educação, fortalecendo o desenvolvimento integral e o suporte às famílias.',
      introHighlights: [
        { label: 'Fundação', value: '07/06/2000' },
        { label: 'Atuação', value: 'Saúde, Social e Educação' },
        { label: 'Público', value: 'Crianças, jovens, adultos e idosos' },
      ],
      servicesKicker: 'Atendimento Multidisciplinar',
      servicesTitle: 'Áreas de cuidado integrado',
      servicesSubtitle:
        'Acompanhamento humanizado voltado ao desenvolvimento, autonomia e bem-estar de pessoas com deficiência, pessoas com TEA e seus cuidadores.',
      servicesList: [
        {
          id: 'psicologia',
          title: 'Psicologia',
          description: 'Escuta acolhedora, suporte emocional e acompanhamento contínuo para atendidos e familiares.',
        },
        {
          id: 'fonoaudiologia',
          title: 'Fonoaudiologia',
          description: 'Estímulo à comunicação, linguagem e habilidades de expressão em todas as faixas etárias.',
        },
        {
          id: 'fisioterapia',
          title: 'Fisioterapia',
          description: 'Reabilitação motora, autonomia funcional e promoção de mobilidade com segurança.',
        },
        {
          id: 'terapia-ocupacional',
          title: 'Terapia Ocupacional',
          description: 'Desenvolvimento de habilidades da vida diária, integração sensorial e participação social.',
        },
        {
          id: 'psicopedagogia',
          title: 'Psicopedagogia',
          description: 'Mediação de processos de aprendizagem respeitando o ritmo e a singularidade de cada pessoa.',
        },
        {
          id: 'nutricao',
          title: 'Nutrição',
          description: 'Orientação alimentar e cuidado nutricional adaptado às necessidades individuais.',
        },
        {
          id: 'psiquiatria',
          title: 'Psiquiatria',
          description: 'Avaliação clínica especializada integrada à rede de apoio multidisciplinar da instituição.',
        },
      ],
      projectsKicker: 'Projetos e Iniciativas',
      projectsTitle: 'Esporte, convivência e visibilidade comunitária',
      projectsSubtitle:
        'Iniciativas esportivas e eventos que fortalecem vínculos, combatem o preconceito e celebram a neurodiversidade.',
      projectsViewAll: 'Ver todos os projetos',
      impactKicker: 'Transparência Financeira',
      impactTitle: 'Prestação de contas em tempo real',
      impactSubtitle:
        'Todos os valores exibidos vêm diretamente do banco de dados e consideram exclusivamente doações Pix confirmadas, preservando o sigilo dos doadores.',
      impactCta: 'Acessar página de Transparência',
      publicationsKicker: 'Comunicados da Organização',
      publicationsTitle: 'Publicações recentes',
      helpKicker: 'Participe dessa rede',
      helpTitle: 'Como você pode apoiar a ONG CAINE',
      helpSubtitle:
        'Sua contribuição via Pix, doação de alimentos, voluntariado ou divulgação sustenta os atendimentos e projetos comunitários.',
      helpCta: 'Ver formas de contribuir',
    },
    about: {
      kicker: 'Sobre a ONG CAINE',
      title: 'Nossa história e compromisso com a inclusão',
      subtitle:
        'Centro de Apoio e Integração de Portadores de Necessidades Especiais — organização sem fins lucrativos sediada em Candeias, Jaboatão dos Guararapes (PE).',
      founderSectionTitle: 'A iniciativa de Onilda Pinheiro',
      founderStory1:
        'A trajetória da ONG CAINE teve início a partir da experiência pessoal de Onilda Pinheiro, que após o AVC do marido enfrentou barreiras para acessar atendimento adequado e garantir direitos básicos de reabilitação e inclusão.',
      founderStory2:
        'Diante dessa realidade, Onilda mobilizou familiares e colaboradores e fundou a instituição em 7 de junho de 2000, transformando a empatia em um centro de referência para pessoas com deficiência, pessoas com Transtorno do Espectro Autista (TEA) e suas famílias.',
      timelineTitle: 'Marcos da nossa caminhada',
      timeline: [
        {
          year: 'Junho de 2000',
          title: 'Fundação oficial em Candeias',
          text: 'Em 7 de junho de 2000, Onilda Pinheiro formaliza a ONG CAINE com foco no acolhimento e na defesa de direitos.',
        },
        {
          year: 'Atuação Contínua',
          title: 'Expansão multidisciplinar',
          text: 'Estruturação das frentes de saúde, assistência social e educação com sete especialidades integradas.',
        },
        {
          year: 'Iniciativas Comunitárias',
          title: 'Esporte inclusivo e conscientização',
          text: 'Consolidação de projetos como Futsal Inclusivo, Futsal Down, Bodyboarding Inclusivo, Caminhada do Autismo e ExpoTEA.',
        },
      ],
      pillarsTitle: 'Princípios do nosso trabalho',
      pillars: [
        {
          title: 'Acolhimento sem barreiras',
          description: 'Atendimento respeitoso que enxerga cada pessoa em sua integralidade, sem estigmas.',
        },
        {
          title: 'Suporte à família cuidadora',
          description: 'Quem cuida também precisa de orientação, escuta e rede de apoio para seguir adiante.',
        },
        {
          title: 'Transparência e responsabilidade',
          description: 'Compromisso ético na gestão de recursos públicos, doações e dados pessoais conforme a LGPD.',
        },
      ],
      familyTitle: 'A importância do acolhimento familiar',
      familyText:
        'Na ONG CAINE, o cuidado vai além da terapia individual: orientamos mães, pais e responsáveis sobre direitos, rotina terapêutica e convivência comunitária, fortalecendo toda a rede de proteção da pessoa atendida.',
      ctaDonate: 'Apoiar com Pix',
      ctaContact: 'Falar com a equipe',
    },
    projects: {
      kicker: 'Projetos Sociais e Esportivos',
      title: 'Iniciativas que transformam pela inclusão',
      subtitle:
        'Conheça as atividades esportivas, culturais e comunitárias promovidas pela ONG CAINE em Jaboatão dos Guararapes.',
      filterAll: 'Todos',
      categories: {
        esporte_inclusivo: 'Esporte Inclusivo',
        neurodiversidade: 'Neurodiversidade',
        comunitario: 'Ação Comunitária',
        saude: 'Saúde e Bem-estar',
        educacao: 'Educação',
      },
      objectiveLabel: 'Objetivo',
      scheduleLabel: 'Informações',
      emptyState: 'Nenhum projeto publicado nesta categoria no momento.',
      loading: 'Carregando projetos...',
      defaultProjects: [
        {
          id: 'futsal-inclusivo',
          title: 'Futsal Inclusivo',
          category: 'esporte_inclusivo',
          description:
            'Treinos adaptados e jogos integrados que promovem coordenação motora, trabalho em equipe e convivência respeitosa em quadra.',
          objective: 'Ampliar a participação esportiva e a socialização de pessoas com deficiência.',
          schedule: 'Atividades esportivas comunitárias em Jaboatão dos Guararapes.',
        },
        {
          id: 'futsal-down',
          title: 'Futsal Down',
          category: 'esporte_inclusivo',
          description:
            'Modalidade dedicada a atletas com síndrome de Down, estimulando autonomia, condicionamento físico e protagonismo no esporte.',
          objective: 'Fortalecer a autoestima e a inclusão esportiva de atletas com síndrome de Down.',
          schedule: 'Treinos e participação em encontros esportivos inclusivos.',
        },
        {
          id: 'esporte-neurodivergentes',
          title: 'Esporte para Pessoas Neurodivergentes',
          category: 'neurodiversidade',
          description:
            'Práticas corporais planejadas com previsibilidade sensorial e mediação acolhedora para crianças, jovens e adultos neurodivergentes.',
          objective: 'Oferecer ambiente seguro e acessível para desenvolvimento motor e vínculo social.',
          schedule: 'Acompanhamento adaptado às necessidades individuais.',
        },
        {
          id: 'bodyboarding-inclusivo',
          title: 'Bodyboarding Inclusivo',
          category: 'esporte_inclusivo',
          description:
            'Vivências no mar com apoio técnico e segurança, levando pessoas com deficiência e TEA à prática do bodyboarding nas praias da região.',
          objective: 'Promover contato com a natureza, confiança corporal e lazer acessível.',
          schedule: 'Ações realizadas no litoral de Jaboatão dos Guararapes.',
        },
        {
          id: 'caminhada-do-autismo',
          title: 'Caminhada do Autismo',
          category: 'comunitario',
          description:
            'Mobilização pública anual com famílias, profissionais e comunidade para ampliar a conscientização sobre o Transtorno do Espectro Autista.',
          objective: 'Combater o preconceito e dar visibilidade aos direitos das pessoas com TEA.',
          schedule: 'Evento comunitário anual aberto à população.',
        },
        {
          id: 'expotea',
          title: 'ExpoTEA',
          category: 'neurodiversidade',
          description:
            'Encontro voltado à informação qualificada, troca de experiências, oficinas e integração entre famílias, especialistas e sociedade.',
          objective: 'Difundir conhecimento sobre inclusão, direitos e práticas de apoio ao autismo.',
          schedule: 'Programação temática e atividades abertas às famílias.',
        },
      ],
    },
    transparency: {
      kicker: 'Prestação de Contas',
      title: 'Transparência Financeira',
      subtitle:
        'Acompanhe em tempo real o total arrecadado via Pix e o histórico anonimizado das doações confirmadas no banco de dados oficial.',
      totalRaisedLabel: 'Total arrecadado (confirmado)',
      confirmedCountLabel: 'Doações confirmadas',
      providerLabel: 'Meio exclusivo',
      destinationTitle: 'Destinação dos recursos',
      destinationDefault:
        'Os recursos confirmados apoiam a manutenção das atividades multidisciplinares e dos projetos esportivos e comunitários da ONG CAINE.',
      ledgerTitle: 'Histórico de arrecadações confirmadas',
      ledgerSubtitle:
        'Exibe exclusivamente transações confirmadas via webhook validado ou conferência administrativa autorizada.',
      ledgerEmpty: 'Ainda não há doações confirmadas registradas no histórico público.',
      loading: 'Carregando dados financeiros...',
      privacyNotice:
        'Conformidade LGPD: nenhum dado pessoal, nome ou CPF dos doadores é divulgado publicamente nesta página.',
      colDate: 'Confirmação',
      colMethod: 'Modalidade Pix',
      colAmount: 'Valor',
      colStatus: 'Situação',
      statusConfirmed: 'Confirmada',
      methodStripePix: 'Stripe Pix',
      methodStaticPix: 'Pix Direto (BR Code)',
    },
    howToHelp: {
      kicker: 'Faça Parte',
      title: 'Como ajudar a ONG CAINE',
      subtitle:
        'Cada gesto de solidariedade fortalece os atendimentos gratuitos e os projetos inclusivos em Candeias e região.',
      pixSectionTitle: 'Doação financeira exclusiva via Pix',
      pixSectionSubtitle:
        'Contribua de forma rápida e segura. As confirmações alimentam diretamente o painel de Transparência.',
      waysTitle: 'Outras formas de contribuir',
      ways: [
        {
          id: 'alimentos',
          title: 'Doação de alimentos',
          description:
            'Contribua com cestas básicas e alimentos para apoio às famílias acompanhadas pela instituição. O agendamento e os pontos de entrega são combinados diretamente pelo Instagram da ONG CAINE.',
          actionLabel: 'Combinar pelo Instagram (@ongcaine)',
          targetHash: '#/contato?categoria=alimentos',
          externalUrl: 'https://www.instagram.com/ongcaine/',
        },
        {
          id: 'voluntariado',
          title: 'Voluntariado',
          description: 'Profissionais de saúde, educação, esporte e apoio comunitário podem somar forças nas atividades.',
          actionLabel: 'Quero ser voluntário',
          targetHash: '#/contato?categoria=voluntariado',
        },
        {
          id: 'campanhas',
          title: 'Participação em campanhas',
          description: 'Participe da Caminhada do Autismo, da ExpoTEA e das ações comunitárias divulgadas nos canais oficiais.',
          actionLabel: 'Ver projetos e ações',
          targetHash: '#/projetos',
        },
        {
          id: 'divulgacao',
          title: 'Divulgação dos projetos',
          description: 'Compartilhe o trabalho da ONG CAINE nas redes sociais para ampliar o alcance e novas parcerias.',
          actionLabel: 'Acessar canais oficiais',
          targetHash: '#/contato',
        },
      ],
    },
    pix: {
      title: 'Contribuir via Pix',
      subtitle: 'Valor mínimo de R$ 5,00. Gere o QR Code ou a chave de pagamento Pix.',
      selectAmount: 'Valor da doação',
      minAmountHint: 'Doação mínima via Pix: R$ 5,00.',
      otherAmount: 'Outro valor',
      customPlaceholder: 'Ex: 15,00 (mín. R$ 5,00)',
      modeLabel: 'Como deseja pagar',
      modeQr: 'QR Code Pix',
      modeKey: 'Chave de pagamento',
      cpfLabel: 'CPF do doador (para validação antifraude)',
      cpfHint: 'Armazenado apenas com hash criptográfico e máscara parcial (LGPD). Nunca exibido publicamente.',
      donorNameLabel: 'Nome completo (opcional)',
      donorNamePlaceholder: 'Seu nome (não será publicado)',
      submitButton: 'Gerar QR Code Pix',
      submitKeyButton: 'Gerar chave de pagamento Pix',
      generating: 'Gerando cobrança Pix...',
      qrTitle: 'Escaneie o QR Code Pix',
      keyTitle: 'Use a chave de pagamento Pix',
      directKeyLabel: 'Chave Pix da instituição',
      copyKeyButton: 'Copiar chave Pix',
      copiedKey: 'Chave Pix copiada',
      copyButton: 'Copiar Pix Copia e Cola',
      copied: 'Chave de pagamento copiada',
      statusPendingStripe: 'Aguardando confirmação automática do pagamento Pix...',
      statusPendingStatic:
        'Pix gerado. Após o pagamento no aplicativo do seu banco, a equipe da ONG CAINE confirmará o recebimento no painel administrativo.',
      statusSucceeded: 'Doação confirmada com sucesso. Obrigado pelo apoio!',
      statusFailed: 'O pagamento não foi concluído.',
      statusExpired: 'Esta cobrança Pix expirou. Você pode gerar uma nova abaixo.',
      unconfiguredTitle: 'Chave Pix / Provedor aguardando configuração',
      unconfiguredBody:
        'Para emitir cobranças reais sem simular pagamentos, configure ASAAS_API_KEY, PIX_KEY ou STRIPE_SECRET_KEY nas variáveis do servidor.',
      errors: {
        invalidAmount: 'Informe um valor válido entre R$ 5,00 e R$ 100.000,00.',
        invalidCpf: 'Informe um CPF válido com 11 dígitos.',
        generic: 'Não foi possível gerar a cobrança Pix no momento.',
      },
      newDonation: 'Gerar outra doação',
    },
    contact: {
      kicker: 'Canais de Atendimento',
      title: 'Fale com a ONG CAINE',
      subtitle:
        'Envie sua mensagem sobre doação de alimentos, voluntariado ou dúvidas, ou acesse diretamente nossos canais oficiais.',
      formTitle: 'Formulário de contato',
      nameLabel: 'Nome completo',
      phoneLabel: 'Telefone / WhatsApp',
      emailLabel: 'E-mail',
      emailOptional: '(opcional)',
      categoryLabel: 'Categoria da mensagem',
      categories: {
        alimentos: 'Doação de alimentos',
        voluntariado: 'Voluntariado',
        duvidas: 'Dúvidas',
      },
      messageLabel: 'Descrição da mensagem',
      consentLabel:
        'Autorizo o tratamento dos meus dados pessoais pela ONG CAINE exclusivamente para responder a esta solicitação, conforme a LGPD.',
      privacySummary: 'Coletamos apenas os dados estritamente necessários para retorno do contato.',
      submitButton: 'Enviar mensagem',
      submitting: 'Enviando...',
      successTitle: 'Mensagem registrada com sucesso',
      successBody: 'A equipe da ONG CAINE recebeu sua solicitação e responderá pelos canais informados.',
      errorGeneric: 'Não foi possível enviar sua mensagem. Verifique os campos e tente novamente.',
      validation: {
        name: 'Informe seu nome completo (mínimo 2 caracteres).',
        phone: 'Informe um telefone válido com DDD (10 ou 11 dígitos).',
        email: 'Informe um endereço de e-mail válido.',
        message: 'Descreva sua mensagem (mínimo 5 caracteres).',
        consent: 'É obrigatório aceitar a política de privacidade (LGPD) para enviar.',
      },
      channelsTitle: 'Canais oficiais verificados',
      channelsSubtitle: 'Utilize apenas os canais oficiais abaixo para falar com a instituição.',
      noEmailNotice: 'A organização não divulga e-mail público institucional; utilize o formulário ou o WhatsApp oficial.',
      foodRedirectTitle: 'Doações de alimentos via Instagram oficial',
      foodRedirectBody:
        'Para doar cestas básicas e alimentos, fale diretamente com a ONG CAINE pelo nosso Instagram oficial (@ongcaine) para combinar entrega e horários.',
      foodRedirectCta: 'Abrir Instagram da ONG CAINE (@ongcaine)',
    },
    admin: {
      title: 'Painel da Equipe',
      subtitle: 'Área restrita à administração autorizada da ONG CAINE',
      loginTitle: 'Acesso restrito com conta autorizada',
      loginDescription:
        'Entre com seu e-mail e senha da equipe ou com sua conta Google autorizada (Firebase Auth).',
      loginButton: 'Entrar com Google',
      loggingIn: 'Autenticando...',
      orDivider: 'ou entre com e-mail e senha',
      emailField: 'E-mail institucional',
      passwordField: 'Senha',
      nameField: 'Nome completo',
      emailLoginButton: 'Entrar com e-mail e senha',
      signupButton: 'Criar conta da equipe',
      switchToSignup: 'Não tem senha cadastrada? Criar conta',
      switchToLogin: 'Já possui conta? Voltar para entrar',
      forgotPassword: 'Esqueci minha senha',
      resetSent: 'Enviamos um link de redefinição de senha para o seu e-mail.',
      verifyEmailTitle: 'Confirme seu e-mail para liberar o acesso',
      verifyEmailBody:
        'Enviamos um link de verificação para a sua caixa de entrada. Clique no link e depois atualize a sessão abaixo.',
      resendVerification: 'Reenviar e-mail de verificação',
      verificationSent: 'E-mail de verificação reenviado. Verifique sua caixa de entrada e spam.',
      refreshSession: 'Já verifiquei, atualizar acesso',
      unauthorizedTitle: 'Acesso não autorizado',
      unauthorizedBody:
        'Sua conta autenticada não possui permissão administrativa ativa no banco de dados da ONG CAINE.',
      signOut: 'Sair',
      tabs: {
        overview: 'Visão geral',
        messages: 'Mensagens',
        donations: 'Doações',
        projects: 'Projetos',
        publications: 'Publicações',
        team: 'Equipe',
        settings: 'Configurações',
      },
      team: {
        title: 'Equipe autorizada',
        subtitle:
          'Aprove ou revogue o acesso administrativo de contas criadas com e-mail e senha ou Google.',
        empty: 'Nenhum membro adicional registrado ainda.',
        grantAdmin: 'Autorizar como admin',
        revokeAdmin: 'Revogar admin',
        activeAdmin: 'Admin ativo',
        memberRole: 'Aguardando aprovação',
        addTitle: 'Autorizar membro manualmente (UID do Firebase Auth)',
        uidField: 'UID do usuário',
        emailField: 'E-mail do membro',
        addButton: 'Autorizar membro',
      },
      overview: {
        confirmedTotal: 'Arrecadação confirmada',
        messagesCount: 'Mensagens recebidas',
        projectsCount: 'Projetos cadastrados',
        publicationsCount: 'Publicações',
        recentActivity: 'Atividades recentes',
        noActivity: 'Nenhuma atividade registrada até o momento.',
      },
      messages: {
        title: 'Mensagens recebidas',
        empty: 'Nenhuma mensagem recebida no banco de dados.',
        markInProgress: 'Em andamento',
        markResolved: 'Concluir',
        deleteAction: 'Excluir',
        consentYes: 'Consentimento LGPD ativo',
      },
      donations: {
        title: 'Controle de doações Pix',
        empty: 'Nenhuma doação registrada no banco de dados.',
        confirmPix: 'Confirmar Pix estático',
        confirming: 'Confirmando...',
        confirmedTag: 'Confirmada',
        pendingTag: 'Pendente',
        maskedDoc: 'CPF mascarado',
      },
      projects: {
        title: 'Gerenciar projetos',
        newButton: 'Novo projeto',
        seedDefaultsButton: 'Importar 6 projetos iniciais',
        titleField: 'Título do projeto',
        objectiveField: 'Objetivo',
        descriptionField: 'Descrição completa',
        categoryField: 'Categoria',
        scheduleField: 'Informações adicionais (opcional)',
        statusField: 'Status',
        published: 'Publicado',
        draft: 'Rascunho',
        save: 'Salvar projeto',
        cancel: 'Cancelar',
        edit: 'Editar',
        delete: 'Excluir',
        publishToggle: 'Alternar publicação',
        empty: 'Nenhum projeto cadastrado no Firestore ainda.',
      },
      publications: {
        title: 'Publicações institucionais',
        newButton: 'Nova publicação',
        titleField: 'Título',
        contentField: 'Conteúdo',
        categoryField: 'Categoria',
        publishedField: 'Publicado no site',
        save: 'Salvar publicação',
        cancel: 'Cancelar',
        edit: 'Editar',
        delete: 'Excluir',
        empty: 'Nenhuma publicação cadastrada.',
        categories: {
          comunicado: 'Comunicado',
          evento: 'Evento',
          relatorio: 'Relatório',
          campanha: 'Campanha',
        },
      },
      settings: {
        title: 'Configurações institucionais',
        destinationLabel: 'Texto sobre destinação dos recursos (exibido em Transparência)',
        saveButton: 'Salvar configurações',
        savedMessage: 'Configurações atualizadas no Firestore.',
        authInfoTitle: 'Conta autenticada',
      },
    },
    footer: {
      description:
        'ONG CAINE — Centro de Apoio e Integração de Portadores de Necessidades Especiais. Candeias, Jaboatão dos Guararapes, PE.',
      navigationTitle: 'Navegação',
      channelsTitle: 'Canais oficiais',
      privacyTitle: 'Privacidade e LGPD',
      privacyText:
        'Tratamento mínimo de dados pessoais, consentimento explícito em formulários e transparência financeira sem exposição de doadores.',
      copyright: '© ONG CAINE · Fundada em 7 de junho de 2000.',
    },
  },
  en: {
    meta: {
      siteName: 'ONG CAINE',
      fullName: 'Support and Integration Center for People with Special Needs',
      location: 'Candeias, Jaboatão dos Guararapes · Pernambuco, Brazil',
      foundedText: 'Founded on June 7, 2000 by Onilda Pinheiro',
    },
    a11y: {
      skipToContent: 'Skip to main content',
      decreaseFont: 'Decrease font size',
      resetFont: 'Default font size',
      increaseFont: 'Increase font size',
      toggleThemeLight: 'Switch to light mode',
      toggleThemeDark: 'Switch to dark mode',
      languageLabel: 'Language',
      navAnnouncement: 'Current page:',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
    },
    nav: {
      home: 'Home',
      about: 'About Us',
      projects: 'Projects',
      transparency: 'Transparency',
      howToHelp: 'How to Help',
      contact: 'Contact',
      admin: 'Team',
      donateNow: 'Donate via Pix',
    },
    home: {
      heroKicker: 'Candeias · Jaboatão dos Guararapes · Since 2000',
      heroTitle: 'Care, inclusion, and dignity for people with disabilities, autism (ASD), and their families.',
      heroSubtitle:
        'ONG CAINE delivers multidisciplinary support, inclusive sports, and community advocacy for children, youth, adults, and seniors.',
      heroCtaHistory: 'Our history',
      heroCtaDonate: 'Make a donation',
      introTitle: 'A journey born from lived experience and collective care',
      introText1:
        'Founded on June 7, 2000 by Onilda Pinheiro, ONG CAINE grew out of the challenges she faced caring for her husband after a stroke, turning a family struggle for rights into a permanent center of care.',
      introText2:
        'As a nonprofit organization, we work across health, social assistance, and education to foster holistic development and family support.',
      introHighlights: [
        { label: 'Founded', value: 'June 7, 2000' },
        { label: 'Focus', value: 'Health, Social Care & Education' },
        { label: 'Serving', value: 'Children, youth, adults & seniors' },
      ],
      servicesKicker: 'Multidisciplinary Care',
      servicesTitle: 'Integrated areas of support',
      servicesSubtitle:
        'Human-centered care designed to promote autonomy, inclusion, and well-being for people with disabilities, ASD, and caregivers.',
      servicesList: [
        {
          id: 'psicologia',
          title: 'Psychology',
          description: 'Welcoming counseling, emotional support, and ongoing guidance for patients and families.',
        },
        {
          id: 'fonoaudiologia',
          title: 'Speech Therapy',
          description: 'Support for communication, language development, and expression across all age groups.',
        },
        {
          id: 'fisioterapia',
          title: 'Physical Therapy',
          description: 'Motor rehabilitation, functional autonomy, and safe mobility support.',
        },
        {
          id: 'terapia-ocupacional',
          title: 'Occupational Therapy',
          description: 'Daily living skills, sensory integration, and active social participation.',
        },
        {
          id: 'psicopedagogia',
          title: 'Psychopedagogy',
          description: 'Learning support respecting each person’s unique pace and strengths.',
        },
        {
          id: 'nutricao',
          title: 'Nutrition',
          description: 'Dietary guidance and nutritional care adapted to individual needs.',
        },
        {
          id: 'psiquiatria',
          title: 'Psychiatry',
          description: 'Specialized clinical care integrated into our multidisciplinary network.',
        },
      ],
      projectsKicker: 'Projects & Initiatives',
      projectsTitle: 'Inclusive sports and community visibility',
      projectsSubtitle:
        'Sports programs and public initiatives that build belonging, fight stigma, and celebrate neurodiversity.',
      projectsViewAll: 'Explore all projects',
      impactKicker: 'Financial Transparency',
      impactTitle: 'Verified real-time accountability',
      impactSubtitle:
        'All figures come directly from our database and reflect only confirmed Pix donations, while keeping donor personal data strictly private.',
      impactCta: 'Open Transparency page',
      publicationsKicker: 'Institutional Updates',
      publicationsTitle: 'Recent publications',
      helpKicker: 'Join the mission',
      helpTitle: 'How you can support ONG CAINE',
      helpSubtitle:
        'Your Pix contribution, food donation, volunteering, or outreach helps sustain multidisciplinary care and community initiatives.',
      helpCta: 'See ways to help',
    },
    about: {
      kicker: 'About ONG CAINE',
      title: 'Our story and commitment to inclusion',
      subtitle:
        'Support and Integration Center for People with Special Needs — a nonprofit organization based in Candeias, Jaboatão dos Guararapes (Pernambuco, Brazil).',
      founderSectionTitle: 'Onilda Pinheiro’s initiative',
      founderStory1:
        'ONG CAINE began from Onilda Pinheiro’s personal journey after her husband experienced a stroke, facing major barriers to obtain adequate care and basic rehabilitation rights.',
      founderStory2:
        'Determined to change that reality, Onilda brought families and volunteers together and founded the organization on June 7, 2000, creating a lasting support hub for people with disabilities, autistic individuals, and their caregivers.',
      timelineTitle: 'Milestones',
      timeline: [
        {
          year: 'June 2000',
          title: 'Official founding in Candeias',
          text: 'On June 7, 2000, Onilda Pinheiro established ONG CAINE to champion welcoming care and disability rights.',
        },
        {
          year: 'Ongoing Care',
          title: 'Multidisciplinary growth',
          text: 'Integration of seven core specialties spanning health, social assistance, and education.',
        },
        {
          year: 'Community Reach',
          title: 'Inclusive sports & advocacy',
          text: 'Creation of Inclusive Futsal, Down Syndrome Futsal, Inclusive Bodyboarding, Autism Walk, and ExpoTEA.',
        },
      ],
      pillarsTitle: 'Guiding principles',
      pillars: [
        {
          title: 'Care without barriers',
          description: 'Respectful support recognizing every individual’s dignity and potential.',
        },
        {
          title: 'Support for caregiving families',
          description: 'Caregivers also receive guidance, listening, and community strength.',
        },
        {
          title: 'Transparency and data protection',
          description: 'Ethical stewardship of donations and personal data in compliance with LGPD.',
        },
      ],
      familyTitle: 'The importance of welcoming families',
      familyText:
        'At ONG CAINE, care extends beyond individual sessions: we guide parents and guardians on rights, therapeutic continuity, and community life.',
      ctaDonate: 'Support via Pix',
      ctaContact: 'Contact the team',
    },
    projects: {
      kicker: 'Social & Sports Projects',
      title: 'Initiatives driving real inclusion',
      subtitle:
        'Discover the sports, neurodiversity, and community actions led by ONG CAINE in Jaboatão dos Guararapes.',
      filterAll: 'All',
      categories: {
        esporte_inclusivo: 'Inclusive Sports',
        neurodiversidade: 'Neurodiversity',
        comunitario: 'Community Action',
        saude: 'Health & Wellness',
        educacao: 'Education',
      },
      objectiveLabel: 'Goal',
      scheduleLabel: 'Details',
      emptyState: 'No published projects in this category yet.',
      loading: 'Loading projects...',
      defaultProjects: [
        {
          id: 'futsal-inclusivo',
          title: 'Inclusive Futsal',
          category: 'esporte_inclusivo',
          description:
            'Adapted training sessions and integrated matches that encourage motor coordination, teamwork, and belonging.',
          objective: 'Expand sports participation and socialization for people with disabilities.',
          schedule: 'Community sports activities in Jaboatão dos Guararapes.',
        },
        {
          id: 'futsal-down',
          title: 'Down Syndrome Futsal',
          category: 'esporte_inclusivo',
          description:
            'Dedicated futsal program for athletes with Down syndrome, building confidence, fitness, and leadership on the court.',
          objective: 'Strengthen self-esteem and inclusive athletic participation.',
          schedule: 'Regular practices and inclusive sports gatherings.',
        },
        {
          id: 'esporte-neurodivergentes',
          title: 'Sports for Neurodivergent People',
          category: 'neurodiversidade',
          description:
            'Physical activities structured with sensory predictability and supportive mediation for neurodivergent participants.',
          objective: 'Provide a safe, accessible environment for motor and social growth.',
          schedule: 'Activities adapted to individual sensory needs.',
        },
        {
          id: 'bodyboarding-inclusivo',
          title: 'Inclusive Bodyboarding',
          category: 'esporte_inclusivo',
          description:
            'Guided ocean sessions with trained support, bringing bodyboarding to people with disabilities and autism.',
          objective: 'Promote connection with nature, body confidence, and accessible leisure.',
          schedule: 'Held along the coast of Jaboatão dos Guararapes.',
        },
        {
          id: 'caminhada-do-autismo',
          title: 'Autism Awareness Walk',
          category: 'comunitario',
          description:
            'Annual public march uniting families, educators, and neighbors to promote autism understanding and respect.',
          objective: 'Combat stigma and raise visibility for the rights of autistic people.',
          schedule: 'Annual open community mobilization.',
        },
        {
          id: 'expotea',
          title: 'ExpoTEA',
          category: 'neurodiversidade',
          description:
            'Knowledge-sharing event featuring workshops, guidance, and dialogue between families, specialists, and society.',
          objective: 'Spread reliable information on autism support and inclusion.',
          schedule: 'Thematic programming open to families.',
        },
      ],
    },
    transparency: {
      kicker: 'Accountability',
      title: 'Financial Transparency',
      subtitle:
        'Track real-time confirmed Pix donations and anonymized fundraising records directly from our official database.',
      totalRaisedLabel: 'Confirmed total raised',
      confirmedCountLabel: 'Confirmed donations',
      providerLabel: 'Payment rail',
      destinationTitle: 'Resource allocation',
      destinationDefault:
        'Confirmed contributions directly support ONG CAINE’s multidisciplinary care and inclusive sports and community initiatives.',
      ledgerTitle: 'Confirmed donation ledger',
      ledgerSubtitle:
        'Only transactions verified via signed webhook or authorized team confirmation are shown.',
      ledgerEmpty: 'No confirmed donations recorded yet.',
      loading: 'Loading financial records...',
      privacyNotice:
        'LGPD compliance: donor names, CPFs, and personal details are never publicly displayed.',
      colDate: 'Confirmed at',
      colMethod: 'Pix Method',
      colAmount: 'Amount',
      colStatus: 'Status',
      statusConfirmed: 'Confirmed',
      methodStripePix: 'Stripe Pix',
      methodStaticPix: 'Direct Pix (BR Code)',
    },
    howToHelp: {
      kicker: 'Get Involved',
      title: 'How to help ONG CAINE',
      subtitle: 'Every contribution helps keep free multidisciplinary care and inclusive projects thriving.',
      pixSectionTitle: 'Pix financial donation',
      pixSectionSubtitle:
        'Fast, secure Pix contributions. Confirmed donations automatically update our Transparency page.',
      waysTitle: 'Other ways to contribute',
      ways: [
        {
          id: 'alimentos',
          title: 'Food donations',
          description:
            'Donate staple foods to support families assisted by the organization. Drop-offs are coordinated directly on ONG CAINE’s official Instagram.',
          actionLabel: 'Coordinate via Instagram (@ongcaine)',
          targetHash: '#/contato?categoria=alimentos',
          externalUrl: 'https://www.instagram.com/ongcaine/',
        },
        {
          id: 'voluntariado',
          title: 'Volunteering',
          description: 'Health, education, sports, and community volunteers are welcome to join our activities.',
          actionLabel: 'Apply as volunteer',
          targetHash: '#/contato?categoria=voluntariado',
        },
        {
          id: 'campanhas',
          title: 'Join campaigns',
          description: 'Participate in the Autism Walk, ExpoTEA, and community events shared on our official channels.',
          actionLabel: 'View projects',
          targetHash: '#/projetos',
        },
        {
          id: 'divulgacao',
          title: 'Spread the word',
          description: 'Share ONG CAINE’s initiatives on social media to reach new supporters and families.',
          actionLabel: 'Official channels',
          targetHash: '#/contato',
        },
      ],
    },
    pix: {
      title: 'Donate via Pix',
      subtitle: 'Minimum amount: R$ 5.00. Generate a Pix QR Code or payment key.',
      selectAmount: 'Donation amount',
      minAmountHint: 'Minimum Pix donation: R$ 5.00.',
      otherAmount: 'Other amount',
      customPlaceholder: 'e.g. 15.00 (min. R$ 5.00)',
      modeLabel: 'Preferred payment format',
      modeQr: 'Pix QR Code',
      modeKey: 'Payment key',
      cpfLabel: 'Donor CPF (anti-fraud validation)',
      cpfHint: 'Stored only with cryptographic hash and partial mask (LGPD). Never displayed publicly.',
      donorNameLabel: 'Full name (optional)',
      donorNamePlaceholder: 'Your name (never published)',
      submitButton: 'Generate Pix QR Code',
      submitKeyButton: 'Generate Pix payment key',
      generating: 'Generating Pix charge...',
      qrTitle: 'Scan the Pix QR Code',
      keyTitle: 'Use the Pix payment key',
      directKeyLabel: 'Institution Pix key',
      copyKeyButton: 'Copy Pix key',
      copiedKey: 'Pix key copied',
      copyButton: 'Copy Pix Copia e Cola',
      copied: 'Payment key copied',
      statusPendingStripe: 'Waiting for automatic Pix payment confirmation...',
      statusPendingStatic:
        'Pix generated. After paying in your bank app, ONG CAINE’s team will confirm receipt in the admin panel.',
      statusSucceeded: 'Donation confirmed. Thank you for your support!',
      statusFailed: 'Payment was not completed.',
      statusExpired: 'This Pix charge has expired. You can generate a new one below.',
      unconfiguredTitle: 'Pix key / provider awaiting configuration',
      unconfiguredBody:
        'To issue real charges without simulating payments, configure ASAAS_API_KEY, PIX_KEY or STRIPE_SECRET_KEY in server environment secrets.',
      errors: {
        invalidAmount: 'Enter a valid amount between R$ 5.00 and R$ 100,000.00.',
        invalidCpf: 'Enter a valid 11-digit CPF.',
        generic: 'Unable to generate Pix charge right now.',
      },
      newDonation: 'Create another donation',
    },
    contact: {
      kicker: 'Official Channels',
      title: 'Contact ONG CAINE',
      subtitle:
        'Send a message regarding food donations, volunteering, or general questions, or reach us through our verified channels.',
      formTitle: 'Contact form',
      nameLabel: 'Full name',
      phoneLabel: 'Phone / WhatsApp',
      emailLabel: 'Email',
      emailOptional: '(optional)',
      categoryLabel: 'Message category',
      categories: {
        alimentos: 'Food donation',
        voluntariado: 'Volunteering',
        duvidas: 'Questions',
      },
      messageLabel: 'Message details',
      consentLabel:
        'I authorize ONG CAINE to process my personal data solely to respond to this inquiry, in accordance with LGPD.',
      privacySummary: 'We collect only the minimum information required to reply.',
      submitButton: 'Send message',
      submitting: 'Sending...',
      successTitle: 'Message submitted successfully',
      successBody: 'ONG CAINE’s team has received your message and will reply via your provided contact details.',
      errorGeneric: 'Could not send your message. Please check the form and try again.',
      validation: {
        name: 'Please enter your full name (at least 2 characters).',
        phone: 'Please enter a valid Brazilian phone number (10 or 11 digits).',
        email: 'Please enter a valid email address.',
        message: 'Please describe your message (at least 5 characters).',
        consent: 'You must accept the privacy consent (LGPD) before submitting.',
      },
      channelsTitle: 'Verified official channels',
      channelsSubtitle: 'Use only the official channels below to communicate with ONG CAINE.',
      noEmailNotice: 'The organization does not publish a public email address; use this form or official WhatsApp.',
      foodRedirectTitle: 'Food donations via official Instagram',
      foodRedirectBody:
        'To donate staple foods, please message ONG CAINE directly on our official Instagram (@ongcaine) to coordinate drop-off.',
      foodRedirectCta: 'Open ONG CAINE Instagram (@ongcaine)',
    },
    admin: {
      title: 'Team Admin Panel',
      subtitle: 'Restricted area for authorized ONG CAINE staff',
      loginTitle: 'Authorized team sign-in',
      loginDescription:
        'Sign in with your team email and password or authorized Google account (Firebase Auth).',
      loginButton: 'Sign in with Google',
      loggingIn: 'Signing in...',
      orDivider: 'or sign in with email & password',
      emailField: 'Team email',
      passwordField: 'Password',
      nameField: 'Full name',
      emailLoginButton: 'Sign in with email & password',
      signupButton: 'Create team account',
      switchToSignup: 'Need an account? Create one',
      switchToLogin: 'Already have an account? Sign in',
      forgotPassword: 'Forgot password',
      resetSent: 'A password reset link has been sent to your email.',
      verifyEmailTitle: 'Verify your email to continue',
      verifyEmailBody:
        'Please open the verification link sent to your inbox, then click refresh access below.',
      resendVerification: 'Resend verification email',
      verificationSent: 'Verification email sent. Check your inbox and spam folder.',
      refreshSession: 'I verified, refresh access',
      unauthorizedTitle: 'Access denied',
      unauthorizedBody: 'Your signed-in account does not have active administrator permissions for ONG CAINE.',
      signOut: 'Sign out',
      tabs: {
        overview: 'Overview',
        messages: 'Messages',
        donations: 'Donations',
        projects: 'Projects',
        publications: 'Publications',
        team: 'Team',
        settings: 'Settings',
      },
      team: {
        title: 'Authorized team',
        subtitle:
          'Grant or revoke administrator permissions for accounts created with email/password or Google.',
        empty: 'No additional members registered yet.',
        grantAdmin: 'Grant admin',
        revokeAdmin: 'Revoke admin',
        activeAdmin: 'Active admin',
        memberRole: 'Pending approval',
        addTitle: 'Authorize member manually (Firebase Auth UID)',
        uidField: 'User UID',
        emailField: 'Member email',
        addButton: 'Authorize member',
      },
      overview: {
        confirmedTotal: 'Confirmed total',
        messagesCount: 'Messages received',
        projectsCount: 'Registered projects',
        publicationsCount: 'Publications',
        recentActivity: 'Recent activity',
        noActivity: 'No activity recorded yet.',
      },
      messages: {
        title: 'Received messages',
        empty: 'No contact messages found in the database.',
        markInProgress: 'In progress',
        markResolved: 'Resolve',
        deleteAction: 'Delete',
        consentYes: 'LGPD consent verified',
      },
      donations: {
        title: 'Pix donations log',
        empty: 'No donations recorded yet.',
        confirmPix: 'Confirm static Pix',
        confirming: 'Confirming...',
        confirmedTag: 'Confirmed',
        pendingTag: 'Pending',
        maskedDoc: 'Masked CPF',
      },
      projects: {
        title: 'Manage projects',
        newButton: 'New project',
        seedDefaultsButton: 'Import 6 initial projects',
        titleField: 'Project title',
        objectiveField: 'Objective',
        descriptionField: 'Description',
        categoryField: 'Category',
        scheduleField: 'Additional details (optional)',
        statusField: 'Status',
        published: 'Published',
        draft: 'Draft',
        save: 'Save project',
        cancel: 'Cancel',
        edit: 'Edit',
        delete: 'Delete',
        publishToggle: 'Toggle publish',
        empty: 'No projects saved in Firestore yet.',
      },
      publications: {
        title: 'Institutional publications',
        newButton: 'New publication',
        titleField: 'Title',
        contentField: 'Content',
        categoryField: 'Category',
        publishedField: 'Published on site',
        save: 'Save publication',
        cancel: 'Cancel',
        edit: 'Edit',
        delete: 'Delete',
        empty: 'No publications created yet.',
        categories: {
          comunicado: 'Announcement',
          evento: 'Event',
          relatorio: 'Report',
          campanha: 'Campaign',
        },
      },
      settings: {
        title: 'Institutional settings',
        destinationLabel: 'Resource allocation note (shown on Transparency page)',
        saveButton: 'Save settings',
        savedMessage: 'Settings saved to Firestore.',
        authInfoTitle: 'Signed-in account',
      },
    },
    footer: {
      description:
        'ONG CAINE — Support and Integration Center for People with Special Needs. Candeias, Jaboatão dos Guararapes, PE, Brazil.',
      navigationTitle: 'Navigation',
      channelsTitle: 'Official channels',
      privacyTitle: 'Privacy & LGPD',
      privacyText:
        'Minimal data collection, explicit form consent, and financial transparency with zero donor PII exposure.',
      copyright: '© ONG CAINE · Founded June 7, 2000.',
    },
  },
  es: {
    meta: {
      siteName: 'ONG CAINE',
      fullName: 'Centro de Apoyo e Integración de Personas con Necesidades Especiales',
      location: 'Candeias, Jaboatão dos Guararapes · Pernambuco, Brasil',
      foundedText: 'Fundada el 7 de junio de 2000 por Onilda Pinheiro',
    },
    a11y: {
      skipToContent: 'Saltar al contenido principal',
      decreaseFont: 'Disminuir fuente',
      resetFont: 'Tamaño estándar de fuente',
      increaseFont: 'Aumentar fuente',
      toggleThemeLight: 'Activar modo claro',
      toggleThemeDark: 'Activar modo oscuro',
      languageLabel: 'Idioma',
      navAnnouncement: 'Página actual:',
      openMenu: 'Abrir menú de navegación',
      closeMenu: 'Cerrar menú de navegación',
    },
    nav: {
      home: 'Inicio',
      about: 'Sobre nosotros',
      projects: 'Proyectos',
      transparency: 'Transparencia',
      howToHelp: 'Cómo ayudar',
      contact: 'Contacto',
      admin: 'Equipo',
      donateNow: 'Donar vía Pix',
    },
    home: {
      heroKicker: 'Candeias · Jaboatão dos Guararapes · Desde 2000',
      heroTitle: 'Acogida, inclusión y dignidad para personas con discapacidad, TEA y sus familias.',
      heroSubtitle:
        'La ONG CAINE ofrece atención multidisciplinaria gratuita, deporte inclusivo y defensa de derechos para niños, jóvenes, adultos y personas mayores.',
      heroCtaHistory: 'Conoce nuestra historia',
      heroCtaDonate: 'Haz una donación',
      introTitle: 'Una trayectoria nacida de la vivencia y el cuidado colectivo',
      introText1:
        'Fundada el 7 de junio de 2000 por Onilda Pinheiro, la ONG CAINE surgió tras los desafíos vividos al cuidar a su esposo después de un ACV, transformando una lucha familiar por derechos en un espacio permanente de acogida.',
      introText2:
        'Sin fines de lucro, actuamos en salud, asistencia social y educación, fortaleciendo el desarrollo integral y el respaldo a las familias.',
      introHighlights: [
        { label: 'Fundación', value: '07/06/2000' },
        { label: 'Áreas', value: 'Salud, Social y Educación' },
        { label: 'Público', value: 'Niños, jóvenes, adultos y mayores' },
      ],
      servicesKicker: 'Atención Multidisciplinaria',
      servicesTitle: 'Áreas de cuidado integrado',
      servicesSubtitle:
        'Acompañamiento humanizado orientado al desarrollo, autonomía y bienestar de personas con discapacidad, TEA y sus cuidadores.',
      servicesList: [
        {
          id: 'psicologia',
          title: 'Psicología',
          description: 'Escucha cercana, apoyo emocional y seguimiento continuo para usuarios y familias.',
        },
        {
          id: 'fonoaudiologia',
          title: 'Fonoaudiología',
          description: 'Estímulo a la comunicación, lenguaje y expresión en todas las edades.',
        },
        {
          id: 'fisioterapia',
          title: 'Fisioterapia',
          description: 'Rehabilitación motora, autonomía funcional y movilidad segura.',
        },
        {
          id: 'terapia-ocupacional',
          title: 'Terapia Ocupacional',
          description: 'Habilidades de la vida diaria, integración sensorial y participación social.',
        },
        {
          id: 'psicopedagogia',
          title: 'Psicopedagogía',
          description: 'Mediación de aprendizajes respetando el ritmo y la singularidad de cada persona.',
        },
        {
          id: 'nutricao',
          title: 'Nutrición',
          description: 'Orientación alimentaria y cuidado nutricional adaptado a cada necesidad.',
        },
        {
          id: 'psiquiatria',
          title: 'Psiquiatría',
          description: 'Evaluación clínica especializada integrada a la red multidisciplinaria.',
        },
      ],
      projectsKicker: 'Proyectos e Iniciativas',
      projectsTitle: 'Deporte, convivencia y visibilidad comunitaria',
      projectsSubtitle:
        'Iniciativas deportivas y eventos que fortalecen vínculos, combaten el prejuicio y celebran la neurodiversidad.',
      projectsViewAll: 'Ver todos los proyectos',
      impactKicker: 'Transparencia Financiera',
      impactTitle: 'Rendición de cuentas en tiempo real',
      impactSubtitle:
        'Los importes provienen directamente de la base de datos e incluyen solo donaciones Pix confirmadas, protegiendo la privacidad de cada donante.',
      impactCta: 'Ir a Transparencia',
      publicationsKicker: 'Comunicados Institucionales',
      publicationsTitle: 'Publicaciones recientes',
      helpKicker: 'Súmate a la red',
      helpTitle: 'Cómo puedes apoyar a la ONG CAINE',
      helpSubtitle:
        'Tu aporte vía Pix, donación de alimentos, voluntariado o difusión sostiene las atenciones y proyectos comunitarios.',
      helpCta: 'Ver formas de ayudar',
    },
    about: {
      kicker: 'Sobre la ONG CAINE',
      title: 'Nuestra historia y compromiso con la inclusión',
      subtitle:
        'Centro de Apoyo e Integración de Personas con Necesidades Especiales — organización sin fines de lucro en Candeias, Jaboatão dos Guararapes (PE).',
      founderSectionTitle: 'La iniciativa de Onilda Pinheiro',
      founderStory1:
        'La historia de la ONG CAINE comenzó a partir de la experiencia personal de Onilda Pinheiro, quien tras el ACV de su esposo enfrentó barreras para acceder a atención y derechos básicos de rehabilitación.',
      founderStory2:
        'Ante esa realidad, Onilda reunió a familias y colaboradores y fundó la institución el 7 de junio de 2000, consolidando un centro de referencia para personas con discapacidad, TEA y sus familias.',
      timelineTitle: 'Hitos de nuestro camino',
      timeline: [
        {
          year: 'Junio de 2000',
          title: 'Fundación oficial en Candeias',
          text: 'El 7 de junio de 2000, Onilda Pinheiro funda la ONG CAINE enfocada en la acogida y defensa de derechos.',
        },
        {
          year: 'Atención Continua',
          title: 'Expansión multidisciplinaria',
          text: 'Consolidación de siete especialidades integradas en salud, asistencia social y educación.',
        },
        {
          year: 'Acción Comunitaria',
          title: 'Deporte inclusivo y concienciación',
          text: 'Desarrollo de Futsal Inclusivo, Futsal Down, Bodyboarding Inclusivo, Caminata del Autismo y ExpoTEA.',
        },
      ],
      pillarsTitle: 'Principios de nuestro trabajo',
      pillars: [
        {
          title: 'Acogida sin barreras',
          description: 'Atención respetuosa centrada en la dignidad de cada persona.',
        },
        {
          title: 'Apoyo a la familia cuidadora',
          description: 'Acompañamos también a madres, padres y cuidadores en su labor diaria.',
        },
        {
          title: 'Transparencia y protección de datos',
          description: 'Gestión ética de donaciones y datos personales conforme a la LGPD.',
        },
      ],
      familyTitle: 'La importancia de acoger a las familias',
      familyText:
        'En la ONG CAINE orientamos a familiares y responsables sobre derechos, continuidad terapéutica y vida comunitaria.',
      ctaDonate: 'Apoyar con Pix',
      ctaContact: 'Hablar con el equipo',
    },
    projects: {
      kicker: 'Proyectos Sociales y Deportivos',
      title: 'Iniciativas que transforman mediante la inclusión',
      subtitle:
        'Conoce las actividades deportivas, culturales y comunitarias impulsadas por la ONG CAINE en Jaboatão dos Guararapes.',
      filterAll: 'Todos',
      categories: {
        esporte_inclusivo: 'Deporte Inclusivo',
        neurodiversidade: 'Neurodiversidad',
        comunitario: 'Acción Comunitaria',
        saude: 'Salud y Bienestar',
        educacao: 'Educación',
      },
      objectiveLabel: 'Objetivo',
      scheduleLabel: 'Información',
      emptyState: 'No hay proyectos publicados en esta categoría por el momento.',
      loading: 'Cargando proyectos...',
      defaultProjects: [
        {
          id: 'futsal-inclusivo',
          title: 'Futsal Inclusivo',
          category: 'esporte_inclusivo',
          description:
            'Entrenamientos adaptados y encuentros deportivos que fomentan coordinación, trabajo en equipo y convivencia.',
          objective: 'Ampliar la participación deportiva y social de personas con discapacidad.',
          schedule: 'Actividades deportivas comunitarias en Jaboatão dos Guararapes.',
        },
        {
          id: 'futsal-down',
          title: 'Futsal Down',
          category: 'esporte_inclusivo',
          description:
            'Modalidad dedicada a deportistas con síndrome de Down, impulsando autonomía y protagonismo deportivo.',
          objective: 'Fortalecer la autoestima y la inclusión en el deporte.',
          schedule: 'Prácticas regulares y encuentros inclusivos.',
        },
        {
          id: 'esporte-neurodivergentes',
          title: 'Deporte para Personas Neurodivergentes',
          category: 'neurodiversidade',
          description:
            'Prácticas diseñadas con previsibilidad sensorial y mediación cercana para personas neurodivergentes.',
          objective: 'Brindar un entorno seguro y accesible para el desarrollo motor y social.',
          schedule: 'Acompañamiento adaptado a cada participante.',
        },
        {
          id: 'bodyboarding-inclusivo',
          title: 'Bodyboarding Inclusivo',
          category: 'esporte_inclusivo',
          description:
            'Jornadas guiadas en el mar con apoyo técnico y seguridad para personas con discapacidad y TEA.',
          objective: 'Promover el contacto con la naturaleza y el ocio accesible.',
          schedule: 'Realizado en las playas de Jaboatão dos Guararapes.',
        },
        {
          id: 'caminhada-do-autismo',
          title: 'Caminata del Autismo',
          category: 'comunitario',
          description:
            'Movilización anual junto a familias y comunidad para sensibilizar sobre el Trastorno del Espectro Autista.',
          objective: 'Combatir prejuicios y visibilizar los derechos de las personas con TEA.',
          schedule: 'Evento comunitario anual abierto al público.',
        },
        {
          id: 'expotea',
          title: 'ExpoTEA',
          category: 'neurodiversidade',
          description:
            'Encuentro de formación, talleres e intercambio entre familias, especialistas y comunidad.',
          objective: 'Difundir conocimiento sobre inclusión y apoyo al autismo.',
          schedule: 'Programación temática abierta a las familias.',
        },
      ],
    },
    transparency: {
      kicker: 'Rendición de Cuentas',
      title: 'Transparencia Financiera',
      subtitle:
        'Consulta en tiempo real el total recaudado vía Pix y el historial anonimizado de donaciones confirmadas.',
      totalRaisedLabel: 'Total recaudado (confirmado)',
      confirmedCountLabel: 'Donaciones confirmadas',
      providerLabel: 'Medio exclusivo',
      destinationTitle: 'Destino de los recursos',
      destinationDefault:
        'Los aportes confirmados respaldan las atenciones multidisciplinarias y los proyectos deportivos y comunitarios de la ONG CAINE.',
      ledgerTitle: 'Historial de donaciones confirmadas',
      ledgerSubtitle:
        'Muestra únicamente transacciones confirmadas mediante webhook validado o verificación administrativa.',
      ledgerEmpty: 'Aún no hay donaciones confirmadas registradas.',
      loading: 'Cargando datos financieros...',
      privacyNotice:
        'Cumplimiento LGPD: nunca se publican nombres, CPF ni datos personales de los donantes.',
      colDate: 'Confirmación',
      colMethod: 'Modalidad Pix',
      colAmount: 'Importe',
      colStatus: 'Estado',
      statusConfirmed: 'Confirmada',
      methodStripePix: 'Stripe Pix',
      methodStaticPix: 'Pix Directo (BR Code)',
    },
    howToHelp: {
      kicker: 'Participa',
      title: 'Cómo ayudar a la ONG CAINE',
      subtitle: 'Cada aporte fortalece las atenciones gratuitas y los proyectos inclusivos.',
      pixSectionTitle: 'Donación financiera exclusiva vía Pix',
      pixSectionSubtitle:
        'Contribuye de forma rápida y segura. Las confirmaciones se reflejan en Transparencia.',
      waysTitle: 'Otras formas de colaborar',
      ways: [
        {
          id: 'alimentos',
          title: 'Donación de alimentos',
          description:
            'Colabora con alimentos para apoyar a las familias acompañadas por la institución. La entrega se coordina directamente por el Instagram oficial de ONG CAINE.',
          actionLabel: 'Coordinar por Instagram (@ongcaine)',
          targetHash: '#/contato?categoria=alimentos',
          externalUrl: 'https://www.instagram.com/ongcaine/',
        },
        {
          id: 'voluntariado',
          title: 'Voluntariado',
          description: 'Profesionales de salud, educación, deporte y apoyo comunitario pueden sumarse.',
          actionLabel: 'Ser voluntario',
          targetHash: '#/contato?categoria=voluntariado',
        },
        {
          id: 'campanhas',
          title: 'Participación en campañas',
          description: 'Acompaña la Caminata del Autismo, ExpoTEA y acciones comunitarias.',
          actionLabel: 'Ver proyectos',
          targetHash: '#/projetos',
        },
        {
          id: 'divulgacao',
          title: 'Difusión de proyectos',
          description: 'Comparte la labor de la ONG CAINE en redes sociales.',
          actionLabel: 'Canales oficiales',
          targetHash: '#/contato',
        },
      ],
    },
    pix: {
      title: 'Contribuir vía Pix',
      subtitle: 'Monto mínimo de R$ 5,00. Genera el código QR o la clave de pago Pix.',
      selectAmount: 'Monto de la donación',
      minAmountHint: 'Donación mínima vía Pix: R$ 5,00.',
      otherAmount: 'Otro monto',
      customPlaceholder: 'Ej: 15,00 (mín. R$ 5,00)',
      modeLabel: 'Cómo deseas pagar',
      modeQr: 'Código QR Pix',
      modeKey: 'Clave de pago',
      cpfLabel: 'CPF del donante (validación antifraude)',
      cpfHint: 'Almacenado solo con hash criptográfico y máscara parcial (LGPD). Nunca se publica.',
      donorNameLabel: 'Nombre completo (opcional)',
      donorNamePlaceholder: 'Tu nombre (no será publicado)',
      submitButton: 'Generar QR Pix',
      submitKeyButton: 'Generar clave de pago Pix',
      generating: 'Generando cobro Pix...',
      qrTitle: 'Escanea el código QR Pix',
      keyTitle: 'Usa la clave de pago Pix',
      directKeyLabel: 'Clave Pix de la institución',
      copyKeyButton: 'Copiar clave Pix',
      copiedKey: 'Clave Pix copiada',
      copyButton: 'Copiar Pix Copia e Cola',
      copied: 'Clave de pago copiada',
      statusPendingStripe: 'Esperando confirmación automática del pago Pix...',
      statusPendingStatic:
        'Pix generado. Tras pagar en tu banco, el equipo de la ONG CAINE confirmará el ingreso en el panel administrativo.',
      statusSucceeded: 'Donación confirmada con éxito. ¡Gracias por tu apoyo!',
      statusFailed: 'El pago no se completó.',
      statusExpired: 'Este cobro Pix expiró. Puedes generar uno nuevo abajo.',
      unconfiguredTitle: 'Clave Pix / Proveedor pendiente de configuración',
      unconfiguredBody:
        'Para emitir cobros reales sin simular pagos, configura ASAAS_API_KEY, PIX_KEY o STRIPE_SECRET_KEY en las variables del servidor.',
      errors: {
        invalidAmount: 'Ingresa un monto válido entre R$ 5,00 y R$ 100.000,00.',
        invalidCpf: 'Ingresa un CPF válido de 11 dígitos.',
        generic: 'No fue posible generar el cobro Pix en este momento.',
      },
      newDonation: 'Generar otra donación',
    },
    contact: {
      kicker: 'Canales de Atención',
      title: 'Contacta con la ONG CAINE',
      subtitle:
        'Envía tu mensaje sobre donación de alimentos, voluntariado o consultas, o comunícate por nuestros canales oficiales.',
      formTitle: 'Formulario de contacto',
      nameLabel: 'Nombre completo',
      phoneLabel: 'Teléfono / WhatsApp',
      emailLabel: 'Correo electrónico',
      emailOptional: '(opcional)',
      categoryLabel: 'Categoría del mensaje',
      categories: {
        alimentos: 'Donación de alimentos',
        voluntariado: 'Voluntariado',
        duvidas: 'Consultas',
      },
      messageLabel: 'Descripción del mensaje',
      consentLabel:
        'Autorizo el tratamiento de mis datos personales por la ONG CAINE exclusivamente para responder esta solicitud, conforme a la LGPD.',
      privacySummary: 'Recopilamos solo los datos mínimos necesarios para responder.',
      submitButton: 'Enviar mensaje',
      submitting: 'Enviando...',
      successTitle: 'Mensaje enviado con éxito',
      successBody: 'El equipo de la ONG CAINE recibió tu mensaje y responderá por los medios indicados.',
      errorGeneric: 'No se pudo enviar el mensaje. Verifica los campos e inténtalo nuevamente.',
      validation: {
        name: 'Ingresa tu nombre completo (mínimo 2 caracteres).',
        phone: 'Ingresa un teléfono válido (10 u 11 dígitos).',
        email: 'Ingresa un correo electrónico válido.',
        message: 'Describe tu mensaje (mínimo 5 caracteres).',
        consent: 'Es obligatorio aceptar el consentimiento de privacidad (LGPD).',
      },
      channelsTitle: 'Canales oficiales verificados',
      channelsSubtitle: 'Utiliza únicamente los canales oficiales a continuación.',
      noEmailNotice: 'La organización no difunde correo institucional público; usa este formulario o el WhatsApp oficial.',
      foodRedirectTitle: 'Donación de alimentos por Instagram oficial',
      foodRedirectBody:
        'Para donar alimentos o cestas básicas, escríbenos directamente en el Instagram oficial de la ONG CAINE (@ongcaine) para coordinar la entrega.',
      foodRedirectCta: 'Abrir Instagram de ONG CAINE (@ongcaine)',
    },
    admin: {
      title: 'Panel del Equipo',
      subtitle: 'Área restringida para administración autorizada de la ONG CAINE',
      loginTitle: 'Acceso restringido con cuenta autorizada',
      loginDescription:
        'Inicia sesión con tu correo y contraseña del equipo o con tu cuenta autorizada de Google (Firebase Auth).',
      loginButton: 'Iniciar sesión con Google',
      loggingIn: 'Autenticando...',
      orDivider: 'o entra con correo y contraseña',
      emailField: 'Correo institucional',
      passwordField: 'Contraseña',
      nameField: 'Nombre completo',
      emailLoginButton: 'Entrar con correo y contraseña',
      signupButton: 'Crear cuenta del equipo',
      switchToSignup: '¿No tienes contraseña? Crear cuenta',
      switchToLogin: '¿Ya tienes cuenta? Volver a iniciar sesión',
      forgotPassword: 'Olvidé mi contraseña',
      resetSent: 'Enviamos un enlace para restablecer la contraseña a tu correo.',
      verifyEmailTitle: 'Verifica tu correo para continuar',
      verifyEmailBody:
        'Enviamos un enlace de verificación a tu correo. Haz clic en él y luego actualiza tu acceso abajo.',
      resendVerification: 'Reenviar correo de verificación',
      verificationSent: 'Correo de verificación reenviado.',
      refreshSession: 'Ya verifiqué, actualizar acceso',
      unauthorizedTitle: 'Acceso denegado',
      unauthorizedBody: 'Tu cuenta no cuenta con permisos administrativos activos en la ONG CAINE.',
      signOut: 'Salir',
      tabs: {
        overview: 'Resumen',
        messages: 'Mensajes',
        donations: 'Donaciones',
        projects: 'Proyectos',
        publications: 'Publicaciones',
        team: 'Equipo',
        settings: 'Configuración',
      },
      team: {
        title: 'Equipo autorizado',
        subtitle:
          'Otorga o revoca permisos administrativos para cuentas creadas con correo y contraseña o Google.',
        empty: 'No hay miembros adicionales registrados todavía.',
        grantAdmin: 'Autorizar como admin',
        revokeAdmin: 'Revocar admin',
        activeAdmin: 'Admin activo',
        memberRole: 'Pendiente de aprobación',
        addTitle: 'Autorizar miembro manualmente (UID de Firebase Auth)',
        uidField: 'UID del usuario',
        emailField: 'Correo del miembro',
        addButton: 'Autorizar miembro',
      },
      overview: {
        confirmedTotal: 'Total confirmado',
        messagesCount: 'Mensajes recibidos',
        projectsCount: 'Proyectos registrados',
        publicationsCount: 'Publicaciones',
        recentActivity: 'Actividad reciente',
        noActivity: 'No hay actividad registrada por ahora.',
      },
      messages: {
        title: 'Mensajes recibidos',
        empty: 'No hay mensajes registrados en la base de datos.',
        markInProgress: 'En curso',
        markResolved: 'Resolver',
        deleteAction: 'Eliminar',
        consentYes: 'Consentimiento LGPD activo',
      },
      donations: {
        title: 'Control de donaciones Pix',
        empty: 'No hay donaciones registradas.',
        confirmPix: 'Confirmar Pix estático',
        confirming: 'Confirmando...',
        confirmedTag: 'Confirmada',
        pendingTag: 'Pendiente',
        maskedDoc: 'CPF enmascarado',
      },
      projects: {
        title: 'Gestionar proyectos',
        newButton: 'Nuevo proyecto',
        seedDefaultsButton: 'Importar 6 proyectos iniciales',
        titleField: 'Título del proyecto',
        objectiveField: 'Objetivo',
        descriptionField: 'Descripción completa',
        categoryField: 'Categoría',
        scheduleField: 'Información adicional (opcional)',
        statusField: 'Estado',
        published: 'Publicado',
        draft: 'Borrador',
        save: 'Guardar proyecto',
        cancel: 'Cancelar',
        edit: 'Editar',
        delete: 'Eliminar',
        publishToggle: 'Cambiar publicación',
        empty: 'No hay proyectos guardados en Firestore todavía.',
      },
      publications: {
        title: 'Publicaciones institucionales',
        newButton: 'Nueva publicación',
        titleField: 'Título',
        contentField: 'Contenido',
        categoryField: 'Categoría',
        publishedField: 'Publicado en el sitio',
        save: 'Guardar publicación',
        cancel: 'Cancelar',
        edit: 'Editar',
        delete: 'Eliminar',
        empty: 'No hay publicaciones registradas.',
        categories: {
          comunicado: 'Comunicado',
          evento: 'Evento',
          relatorio: 'Informe',
          campanha: 'Campaña',
        },
      },
      settings: {
        title: 'Configuración institucional',
        destinationLabel: 'Nota sobre destino de recursos (visible en Transparencia)',
        saveButton: 'Guardar configuración',
        savedMessage: 'Configuración guardada en Firestore.',
        authInfoTitle: 'Cuenta autenticada',
      },
    },
    footer: {
      description:
        'ONG CAINE — Centro de Apoyo e Integración de Personas con Necesidades Especiales. Candeias, Jaboatão dos Guararapes, PE.',
      navigationTitle: 'Navegación',
      channelsTitle: 'Canales oficiales',
      privacyTitle: 'Privacidad y LGPD',
      privacyText:
        'Recopilación mínima de datos, consentimiento explícito y transparencia financiera sin exposición de donantes.',
      copyright: '© ONG CAINE · Fundada el 7 de junio de 2000.',
    },
  },
};

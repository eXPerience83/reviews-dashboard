# Manual do utilizador — Google Reviews Dashboard

> Versão v0.2.0, preparada para distribuição estável. O candidato passou a aceitação no Chrome de referência (#10); não foi realizada uma revisão linguística nativa exaustiva nem uma validação de instalações específicas. Publicação e artefacto final: #12.

## 1. Início rápido

Utilize o Google Chrome e o ficheiro `generar_dashboard.html` da compilação autorizada. Abra-o diretamente como ficheiro local (`file://`). Não necessita de Node, Python, servidor, extensões ou instalação adicional. A importação manual e as exportações funcionam sem ligação à Internet. O Apify é opcional.

Comece pela [demonstração fictícia](../demo/README.md). Transfira os dois ficheiros de exemplo sem os transformar. Selecione JSONL/JSON como origem, importe `reviews.jsonl` e, opcionalmente, `config.json`. Prima **Gerar painel**, abra o HTML transferido e escolha **Todo o intervalo importado**. São esperadas 5 avaliações contabilizadas, média de 3,8 estrelas e 2 excluídas do cálculo da loja (3 no indicador de exclusões, incluindo a menção múltipla). As datas da demonstração são fixas.

## 2. Gerar um painel

1. Selecione um ou vários ficheiros JSONL ou JSON compatíveis com o Apify. CSV não é suportado.
2. Se forem detetadas várias lojas, escolha uma. Cada painel corresponde a uma única loja.
3. Importe opcionalmente o JSON de configuração dessa loja. Se a identidade não corresponder, escolha outra loja ou prossiga sem configuração. Não force a correspondência.
4. A consolidação das capturas é o modo predefinido. Pode escolher a captura mais recente ou uma captura completa específica. As observações com o mesmo ID são reconciliadas; observações antigas ausentes da última captura podem tornar-se registos de auditoria. Duplicados contraditórios dentro de uma captura são bloqueados.
5. Verifique o resumo, prima **Gerar painel**, guarde e abra `dashboard_tienda_<store_id>.html`.

As capturas partilhadas mostram r51 (`f5e0d64634fe24bb`) com a demonstração fictícia em espanhol. Para o software deste candidato, consulte [LICENSE](../../LICENSE.md); os dados CC BY têm condições independentes.

![Gerador com ficheiros da demonstração fictícia](../images/generator-files.webp)

Sem configuração, os objetivos mensais são de 200 avaliações por loja e 20 por comercial. A deteção automática de nomes é indicativa; reveja sempre os comerciais e respetivos aliases.

As novas importações exigem o `reviewId` original de cada avaliação. As linhas sem ID verificável são omitidas e assinaladas; não comprovam cobertura completa. Uma captura sem IDs válidos é rejeitada. As cópias completas antigas mantêm os IDs locais como não verificados, sem os promover automaticamente.

## 3. Ler o relatório

O período inicial corresponde aos últimos 30 dias de calendário, incluindo hoje. Pode selecionar o mês atual, um mês presente nos dados ou Todo o intervalo importado. Os objetivos mensais não são proporcionais ao número de dias; no intervalo completo não é apresentada a comparação com o objetivo mensal da loja. O ranking mantém o objetivo mensal e a percentagem de cada comercial; os alertas continuam a comparar a respetiva contagem com esse objetivo. Datas ausentes ou inválidas podem aparecer no intervalo completo, mas não nos períodos delimitados.

No cálculo dos períodos, as datas e horas com fuso horário são interpretadas em Europe/Madrid; as datas civis sem fuso são preservadas. Ao comparar o mês em curso com o anterior, considera-se o mês anterior completo, e não o mesmo número de dias.

- Resumo: avaliações contabilizadas, média, distribuição e objetivos do período. As métricas globais do Google, quando disponíveis, pertencem à captura e não aos cálculos do período.
- Ranking: exatamente um comercial elegível detetado recebe crédito individual. Várias menções elegíveis contam para a loja sem duplicar crédito individual. Os comerciais elegíveis com zero avaliações continuam visíveis.
- Avaliações: filtre identificadas, não identificadas, menções múltiplas, fora do ranking e registos de auditoria. Leia o texto antes de corrigir a atribuição. Uma correspondência automática não comprova identidade nem desempenho. Os cartões de avaliações do período e de acompanhamento abrem o explorador com o filtro correspondente, mantendo o período. Os filtros de exclusão distinguem edição, vários comerciais, configuração do ranking e outros motivos; as menções múltiplas contam para a loja, não para o ranking.
- Alertas: avaliações contabilizadas até 3 estrelas e avisos de sessão. As editadas e outras excluídas continuam visíveis, mas não contam. Uma possível ausência não confirma uma eliminação pelo Google. Na consolidação, os registos antigos de auditoria não contam; numa atualização incremental, a mera ausência não retira automaticamente o crédito anterior.
- As comparações utilizam avaliações contabilizáveis disponíveis, incluindo o histórico conservado. A cobertura incerta é indicada no resumo, ranking e JPG; sem dados anteriores contabilizáveis, não se deduz zero nem diferença. Uma captura parcial não comprova uma diminuição.

![Resumo e indicadores da demonstração fictícia](../images/dashboard-summary.webp)

![Ranking comercial da demonstração fictícia](../images/dashboard-ranking.webp)

## 4. Configuração dos comerciais

Abra a configuração. Adicione comerciais e aliases separados por vírgulas (variantes, alcunhas ou formas acordadas). Defina os objetivos da loja e individuais. Prima **Aplicar todas as alterações** antes de verificar os resultados. Também pode corrigir a atribuição no explorador de avaliações.

Ativo e no ranking: pode receber crédito individual e aparece mesmo a zero. Ativo fora do ranking: identificável, mas sem crédito individual. Ignorado: não é atribuído à identidade nem recriado automaticamente. Funda aliases num destino ativo sem duplicar objetivos. Ignorar ou reativar um grupo existente mantém a fusão; não funda pessoas diferentes apenas por terem o mesmo nome.

Nomes compostos ambíguos exigem revisão manual. A configuração explícita tem prioridade sobre o catálogo. Não utilize o ranking automático como avaliação laboral definitiva.

Altere o idioma da interface ou o tema visual na configuração e aplique as alterações. A v0.2.0 oferece seis idiomas de interface experimentais. O candidato r55, posterior à v0.2.0 (#52), acrescenta valenciano, catalão, basco e galego (dez idiomas no total). No r55, se o Chrome não suportar os formatos regionais Intl pedidos, datas e números usam es-ES, sem alterar a preferência de idioma nem o fuso de análise Europe/Madrid. Não alteram os dados originais das avaliações. O tema afeta o HTML e o JPG, não os cálculos. Há cinco temas: azul (predefinido), amarelo, verde, laranja quente e violeta.

![Configuração de comerciais, idioma e tema](../images/dashboard-config.webp)

## 5. Atualizar dados e ampliar histórico

Em **Atualizar dados**, utilize **Importar JSON/JSONL** para uma nova captura da mesma loja. Reveja a pré-visualização e prima **Aplicar atualização** ou descarte. O relatório não muda antes da confirmação. As atualizações por ID preservam observações antigas não recebidas e exclusões estabelecidas; não presuma uma cobertura completa.

Para ficheiros anteriores, utilize **Ampliar histórico (vários JSON/JSONL)**. O lote é validado e aplicado em conjunto. Uma observação antiga não substitui outra mais recente nem altera as métricas globais da última captura. As datas e identidades têm de ser fiáveis. IDs locais ambíguos, conflitos de identidade ou duplicados contraditórios podem bloquear o lote para proteger os indicadores. Não altere IDs para forçar uma importação.

![Pré-visualização da atualização incremental de dados](../images/dashboard-update.webp)

## 6. Aquisição opcional através do Apify (online)

Utilize a sua própria conta, um token pessoal e apenas lojas e dados para os quais tenha autorização de tratamento. Consulte os termos do Google e do Apify. Não partilhe tokens nem dados pessoais. Consulte a [documentação oficial do Apify](https://docs.apify.com/integrations/api) para gerir o token.

No gerador, selecione Apify como origem e introduza uma ligação do Google Maps ou Place ID. No painel, o destino está associado à loja e não é editável. Os parâmetros iniciais são 90 dias de calendário, máximo de 600 avaliações e limite solicitado de 0,75 USD. Verifique e ajuste. Os campos aceitam 1–365 dias, 1–5000 avaliações e 0,01–10 USD. O idioma de aquisição é independente do idioma da interface: o fornecedor atual solicita `es`, sem determinar o idioma real dos textos.

Antes de premir **Obter avaliações**, verifique preços atuais, conta, destino, intervalo, número máximo e limite solicitado em USD, e confirme o consentimento. Pode haver custos mesmo com poucas ou nenhumas avaliações. O custo final é comunicado pelo serviço ou desconhecido. Não há garantia de custo exato ou de cobertura. Não contorne uma verificação prévia (preflight) que falhou.

Acompanhe o progresso. Se a ligação falhar após o início, não repita o POST: verifique a execução na sua conta. Com um Run ID existente e o token correspondente, **Recuperar resultados** obtém os resultados sem iniciar outra execução. O cancelamento está limitado às execuções iniciadas e controladas pela sessão; fechar o separador não cancela a execução remota. Faça a gestão das restantes execuções no Apify.

No gerador, prima **Confirmar loja e usar avaliações** antes de gerar. No painel, reveja a pré-visualização e aplique a atualização. Se a API falhar, mantenha os dados existentes e utilize a importação manual. Não desative CORS nem utilize proxies públicos. O token fica em memória e não é guardado no HTML, na configuração ou nas cópias.

## 7. Guardar, exportar e restaurar

| Ficheiro | Utilização |
| --- | --- |
| HTML do painel | Dados e configuração; prima Guardar painel atualizado e verifique a transferência antes de fechar. |
| Configuração JSON | Comerciais, aliases, objetivos e preferências; não contém o histórico. |
| JSONL de avaliações observadas | Observações da última captura/atualização; não é uma cópia completa do histórico. |
| Cópia completa JSON | Histórico, proveniência, avisos e configuração; restaurar apenas no gerador atualizado. |
| Ranking JPG | Imagem do período/tema; não é uma cópia de segurança. Pode conter nomes e métricas: partilhe apenas com autorização. |

Exportar a configuração aplica primeiro as alterações de configuração pendentes. Não substitui a gravação do HTML atualizado nem a cópia completa JSON se precisar de conservar as avaliações e o histórico.

Aplique as alterações e guarde o HTML atualizado. O Chrome utiliza o mecanismo habitual de transferência; não substitui ficheiros automaticamente. Para substituir um ficheiro anterior, ative a opção de perguntar onde guardar e verifique o nome. Reabra o ficheiro transferido antes de eliminar a cópia anterior. O navegador não conserva as alterações de sessão por si só.

Para restaurar, abra o gerador atualizado, selecione a cópia JSON do painel na secção de restauro completo, prima **Restaurar e gerar painel**, confirme o resumo e abra o novo HTML. Não importe uma cópia completa como captura de avaliações. Mantenha cópias privadas e verifique identidade, contagens e configuração.

![Exportação JPG do ranking](../images/ranking-export-jpg.webp)

![Restauro de cópia completa JSON no gerador](../images/generator-restore.webp)

## 8. Resolução de problemas e privacidade

- Sem registos no período: escolha Todo o intervalo importado e verifique datas e cobertura.
- Configuração incompatível ou captura rejeitada: verifique loja, datas, formato, IDs e limites. Não force a importação nem remova exclusões para aumentar números.
- Avaliação não identificada ou mal atribuída: reveja aliases e estado, aplique as alterações; não trate possíveis apelidos como nomes próprios compostos confirmados.
- Erro de API, permissões, quota ou CORS: mantenha o ficheiro local, verifique a conta e importe manualmente. Não inicie extrações pagas apenas para testar.
- Alterações perdidas: abra o HTML guardado correto ou restaure uma cópia completa. A configuração por si só não recupera avaliações.
- Ligação individual ao Google: disponível apenas para identificadores compatíveis; formato não oficial que pode não funcionar. Abri-la é uma ação online explícita.
- Ao comunicar um problema, indique versão, revisão e impressão digital na informação. Forneça apenas contagens e erros expurgados de dados privados; nunca tokens, Run IDs, nomes, moradas, avaliações ou ficheiros de produção.

Os ficheiros permanecem locais salvo ações online explícitas. Proteja HTML, JSONL, JSON e JPG transferidos: podem conter dados pessoais. Nunca envie dados reais para o GitHub nem distribua ficheiros de lojas sem autorização. Consulte a [licença](../../LICENSE.md), a [proveniência dos nomes](../NAME_CATALOG_SOURCES.md) e a [aceitação no Chrome](../SMOKE_TEST.md). O código-fonte está disponível sob licença, não é open source segundo a OSI; isso não autoriza a utilização por qualquer empresa.

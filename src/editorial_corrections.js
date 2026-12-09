/* Editorial errata applied to the live lesson, preserving archived input and question IDs. */
(() => {
  'use strict';
  const id = 't_114';
  const revision = '2026-12-07-pitot-convex';
  const applied = window.EXATAS_EDITORIAL_CORRECTIONS || {};
  if (applied[id]?.revision === revision) return;

  const base = window.EXATAS_LABS?.[id];
  const extension = window.TOPIC_EXTENSIONS?.[id];
  if (!base || !extension || typeof base.compute !== 'function') {
    throw new Error('A revisão editorial de Pitot exige o catálogo e o conteúdo compilado.');
  }

  extension.overview = 'Um quadrilátero convexo cíclico tem os quatro vértices numa circunferência e ângulos opostos suplementares. Um quadrilátero convexo tangencial tem uma circunferência inscrita tocando os quatro lados. Para lados consecutivos a, b, c, d de um quadrilátero convexo não degenerado, a igualdade a+c=b+d é necessária e suficiente para essa tangência. Os dois painéis estudam propriedades distintas: o ângulo A pertence ao painel cíclico; os lados pertencem ao painel tangencial. Os comprimentos não escolhem uma única forma geométrica.';
  extension.pitfall = {
    title: 'Verifique as hipóteses de Pitot',
    text: 'A recíproca de Pitot vale para quadriláteros convexos não degenerados. Confira a positividade e a ordem dos lados. Quando d=a+c−b é positivo, os lados deste painel permitem uma realização convexa tangencial; quando d≤0, não formam o candidato anunciado. A igualdade não determina um desenho único nem vincula o ângulo do outro painel.'
  };
  base.theory = 'Um quadrilátero convexo é cíclico se, e somente se, seus ângulos opostos são suplementares. Para um quadrilátero convexo não degenerado com lados consecutivos a, b, c, d, Pitot e sua recíproca dizem que existe circunferência inscrita se, e somente se, a+c=b+d. Essa igualdade caracteriza a tangência, mas não determina uma forma única a partir dos comprimentos.';
  base.formula = 'Convexo cíclico: A+C=180°; convexo tangencial: a+c=b+d, com lados consecutivos positivos.';
  base.assumptions = 'Os painéis são independentes e consideram quadriláteros convexos não degenerados. No painel de lados, a, b, c são positivos e d=a+c−b precisa ser positivo. As medidas são comprimentos na mesma unidade; o modelo mostra relações numéricas e não seleciona uma construção única. Aproximações da tela não substituem valores exatos.';

  const compute = base.compute;
  base.compute = function correctedPitotExplanation(params) {
    const result = compute.call(this, params);
    const d = params.a + params.c - params.b;
    const explanation = d > 0
      ? 'São dois painéis independentes. No cíclico, o ângulo oposto é 180°−A. No tangencial, d=a+c−b é positivo, e os lados consecutivos satisfazem a+c=b+d. Eles admitem uma realização convexa não degenerada e, pela recíproca de Pitot, uma circunferência inscrita. Os comprimentos não determinam uma única forma.'
      : 'São dois painéis independentes. A relação C=180°−A continua válida no painel cíclico. No painel tangencial, d=a+c−b não é positivo; portanto, não há quadrilátero não degenerado com os comprimentos propostos. Ajuste a, b ou c para obter quatro lados positivos.';
    return { ...result, explanation };
  };

  // Reassign only the lesson source list: canonical questions keep their original sources.
  const source = {
    title: 'A. F. Beardon — Pitot’s theorem, dynamic geometry and conics, The Mathematical Gazette 105(562), 2021',
    pages: 'Resumo público do artigo; texto integral não consultado',
    coverage: 'Direta',
    note: 'Verificação editorial da recíproca no caso convexo. DOI: 10.1017/mag.2021.7. https://www.cambridge.org/core/journals/mathematical-gazette/article/abs/pitots-theorem-dynamic-geometry-and-conics/3E40A70B857EEEAAC5A6FDBAB4BF419B'
  };
  extension.sources = [...extension.sources, source];
  window.EXATAS_EDITORIAL_CORRECTIONS = {
    ...applied,
    [id]: {
      revision,
      reason: 'Explicitar a suficiência de Pitot sob convexidade e distinguir existência de unicidade da forma.',
      source: 'https://doi.org/10.1017/mag.2021.7',
      questionsChanged: false,
      numericalModelChanged: false
    }
  };
})();

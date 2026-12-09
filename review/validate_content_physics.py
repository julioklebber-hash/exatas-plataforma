"""Validação de estrutura, autoria separada, referências e cálculos de Física."""
import json,re,math,hashlib
from pathlib import Path
from collections import Counter
B=Path(__file__).resolve().parent.parent
P=json.loads((B/'src/content_physics.json').read_text())
W=json.loads((B/'src/conversion_workshop.json').read_text())
SM=json.loads((B/'review/physics_source_map.json').read_text())
MAN={x['id']:x for x in json.loads((B/'review/model_manifest.json').read_text())}
A=json.loads((B/'review/physics_numeric_audit.json').read_text())
WA=json.loads((B/'review/conversion_numeric_audit.json').read_text())
errors=[];checks=[]
def check(label,condition,detail=None):
 checks.append({'check':label,'passed':bool(condition),**({'detail':detail} if detail is not None else {})})
 if not condition:errors.append(label)
def norm(x):return re.sub(r'\W+','',x.lower())
check('85 IDs canônicos únicos, em ordem', [x['topicId'] for x in P]==[f't_{n}' for n in range(122,207)])
allstems=[];balance=Counter();words=[];notes=[]
for r in P:
 tid=r['topicId']; words.append({'topicId':tid,'overview':len(r['overview'].split()),'pitfall':len(r['pitfall']['text'].split())})
 check(tid+': visão conceitual entre 60 e 110 palavras',60<=words[-1]['overview']<=110)
 check(tid+': armadilha entre 25 e 50 palavras',25<=words[-1]['pitfall']<=50)
 check(tid+': investigação completa',set(r['investigation'])=={'prediction','action','observe','conclusion'} and all(r['investigation'].values()))
 check(tid+': exatamente duas questões',len(r['questions'])==2)
 check(tid+': chaves conceito e aplicação',[q['key'] for q in r['questions']]==['conceito','aplicacao'])
 legacy={norm(q.get('question','')) for q in MAN[tid]['questions']}
 for q in r['questions']:
  name=tid+':'+q['key'];balance[q['answer']]+=1;allstems.append(norm(q['stem']))
  check(name+': quatro alternativas distintas',len(q['options'])==4 and len({re.sub(r'\s+',' ',o.strip().lower()) for o in q['options']})==4)
  check(name+': índice de resposta válido',isinstance(q['answer'],int) and 0<=q['answer']<4)
  check(name+': feedback em todas alternativas',len(q['feedback'])==4 and all(len(f)>10 for f in q['feedback']))
  check(name+': resolução em pelo menos dois passos',len(q['steps'])>=2 and all(len(s)>8 for s in q['steps']))
  check(name+': habilidade dica e explicação',all(q[k] for k in ('skill','hint','explanation','stem','difficulty')))
  check(name+': enunciado diferente do legado',norm(q['stem']) not in legacy)
 check(tid+': fontes reais e classificadas',bool(r['sources']) and all(s['coverage'] in {'Direta','Parcial','Base existente'} and s['title'] and s['note'] for s in r['sources']))
 if int(tid[2:])>=132:
  ls=r.get('legacySolution',{})
  check(tid+': resolução legada específica',len(ls.get('steps',[]))>=2 and len(ls.get('explanation',''))>50)
check('170 enunciados originais distintos entre si',len(allstems)==170 and len(set(allstems))==170)
check('24 itens numéricos na oficina',len(W)==24)
check('IDs únicos da oficina',len({w['id'] for w in W})==24)
for w in W:
 name=w['id']
 check(name+': tópico canônico de Física',w['topicId'] in {r['topicId'] for r in P})
 check(name+': resposta finita e tolerância explícita',isinstance(w['answer'],(int,float)) and math.isfinite(w['answer']) and isinstance(w['toleranceAbs'],(int,float)) and w['toleranceAbs']>=0)
 check(name+': solução fonte e unidade presentes',len(w['steps'])>=2 and all(w[k] for k in ('stem','hint','explanation','unit')) and bool(w['source']['pages']))
 # Um zero acidental nunca é aceito para a resposta pequena não nula.
 if w['answer']!=0:check(name+': tolerância não inclui zero',w['toleranceAbs']<abs(w['answer']))
check('94 cálculos independentes das questões passaram',len(A)==94 and all(a['passed'] and math.isclose(a['computed'],a['expected'],rel_tol=1e-10,abs_tol=1e-12) for a in A))
check('24 cálculos independentes da oficina passaram',len(WA)==24 and all(a['passed'] and math.isclose(a['calculated'],a['expected'],rel_tol=1e-10,abs_tol=1e-12) for a in WA))
check('75 resoluções legadas de Física',sum('legacySolution' in r for r in P)==75)
coverage=Counter(x['bookCoverage'] for x in SM['topics'])
report={
 'status':'passed' if not errors else 'failed',
 'scope':'Validação editorial e numérica do conteúdo de Física; não substitui testes do controlador ou auditoria pedagógica da equipe.',
 'topics':85,'newMultipleChoiceQuestions':170,'legacySolutions':75,'numericWorkshopQuestions':24,
 'answerIndexDistribution':dict(sorted(balance.items())),
 'overviewWords':{'min':min(x['overview'] for x in words),'max':max(x['overview'] for x in words)},
 'pitfallWords':{'min':min(x['pitfall'] for x in words),'max':max(x['pitfall'] for x in words)},
 'independentCalculationChecks':{'newQuestions':len(A),'numericWorkshop':len(WA),'passed':True,'files':['physics_numeric_audit.json','conversion_numeric_audit.json']},
 'bookCoverageNewPhysics2':dict(coverage),
 'controlsReview':{'topics':85,'method':'Leitura individual dos roteiros de investigação e confronto com rótulos, valores, limites, passos e modos no model_manifest.json. Os exemplos propostos usam controles existentes; valores numéricos de questões são independentes da configuração atual do Lab.','result':'Nenhuma instrução exige controle inexistente. Casos de observação incluem os modos e suas hipóteses.'},
 'editorialReview':{'newStemsAllDistinct':True,'newStemsNotCopiedFromLegacy':True,'conceptualOverlapRevised':['t_140','t_144','t_146','t_147','t_150'],'legacyAnswerChanges':[],'reviewedLegacyAnswers':75,'comments':['As soluções legadas mantêm enunciados e gabaritos, acrescentando hipóteses, equações e interpretação específicas.','Os textos novos foram escritos pela plataforma; as referências documentam fundamentos e tipologias, sem atribuição fictícia a prova ou livro.','Todas as respostas foram conferidas por leitura das quatro alternativas; os testes numéricos verificam expressões adicionais e não apenas um espelho do índice de gabarito.']},
 'sourceErrataAvoided':[
 {'source':'Apostila de Física 2 POLIEDRO MED 2025','pdfPage':319,'detail':'Exercício resolvido 11: o conjunto de três raios corretos corresponde à alternativa C, embora a linha impressa indique D. Novo conteúdo não reproduz esse gabarito.'},
 {'source':'Apostila de Física 2 POLIEDRO MED 2025','pdfPage':322,'detail':'Exercício resolvido 14: f=−40 cm e p=30 cm fornecem q=−120/7 cm≈−17,14 cm; o resultado impresso perde um fator 10. Novo cálculo de lente divergente foi resolvido de modo independente.'},
 {'source':'Lista de Exercícios — Conversão de Unidades','pdfPage':3,'detail':'Fixação 7: figura traz 48 min e texto 43 min; os itens autorais de tempo usam dados únicos e consistentes.'},
 {'source':'Lista de Exercícios — Conversão de Unidades','pdfPage':4,'detail':'Fixação 14: a contagem da posição na fila admite leitura ambígua; a oficina explicita quantidade e ausência de perdas.'},
 {'source':'Lista de Exercícios — Conversão de Unidades','pdfPage':6,'detail':'Treinamento 8 usa classificação inadequada de milha como CGS; os itens novos não repetem essa atribuição.'}],
 'limitations':['Apostila de Física 2: leitura selecionada de 106 páginas, não leitura integral das 382 páginas.','Lista de conversões: leitura das 15 páginas e inventário das 60 questões, sem reutilizar seus enunciados.','Tópicos não cobertos pela nova apostila estão identificados como base existente; não foram atribuídas páginas fictícias.','Não foram alterados algoritmos ou desenhos dos modelos por estes arquivos editoriais.'],
 'workshopGroups':dict(Counter(w['category'] for w in W)),
 'files':{p.name:{'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'bytes':p.stat().st_size} for p in [B/'src/content_physics.json',B/'src/conversion_workshop.json']},
 'checksRun':len(checks),'checksPassed':sum(c['passed'] for c in checks),'errors':errors,'checks':checks,'wordCounts':words
}
(B/'review/content_physics_validation.json').write_text(newline='\n',data=json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:report[k] for k in ('status','topics','newMultipleChoiceQuestions','legacySolutions','numericWorkshopQuestions','checksRun','checksPassed','errors','answerIndexDistribution','overviewWords','pitfallWords')},ensure_ascii=False,indent=2))
assert not errors, errors

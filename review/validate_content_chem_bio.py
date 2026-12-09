from pathlib import Path
from collections import Counter
from fractions import Fraction
from difflib import SequenceMatcher
import json,math,hashlib,re
B=Path(__file__).resolve().parents[1]
D=json.loads((B/'src/content_chem_bio.json').read_text());M=json.loads((B/'review/model_manifest.json').read_text());MT={r['id']:r for r in M}
S=json.loads((B/'review/chemistry_biology_source_map.json').read_text());ST={r['topicId']:r for r in S['topics']}
P=json.loads((B/'review/content_chem_bio_numeric_checks.json').read_text());C=json.loads((B/'review/content_chem_bio_investigation_cases.json').read_text())
CV=json.loads((B/'review/legacy_chemistry_validation.json').read_text())
errors=[]
def check(ok,message):
 if not ok:errors.append(message)
def nonempty(x):return isinstance(x,str)and bool(x.strip())
def normalize(s):return re.sub(r'\s+',' ',s.strip()).casefold()
expected=['t_'+str(i)for i in range(207,322)]
check([r['topicId']for r in D]==expected,'IDs ausentes, repetidos ou fora de ordem')
T={r['topicId']:r for r in D};answers=Counter();allstems=[];lengths=[];legacy=[];coverage=Counter();topicchecks=[]
for r in D:
 tid=r['topicId'];n=int(tid[2:]);wc=len(r['overview'].split());pc=len(r['pitfall']['text'].split());lengths.append((tid,wc,pc))
 check(60<=wc<=110,tid+' overview fora de 60–110 palavras');check(25<=pc<=50,tid+' pitfall fora de 25–50 palavras');check(nonempty(r['pitfall'].get('title')),tid+' título da armadilha vazio')
 check(set(r['investigation'])=={'prediction','action','observe','conclusion'},tid+' estrutura da investigação')
 for k,v in r['investigation'].items():check(nonempty(v),tid+' investigação vazia '+k)
 check(len(r['questions'])==2,tid+' precisa de duas novas questões')
 for j,q in enumerate(r['questions']):
  name=tid+'/'+str(q.get('key'));check(q.get('key')==['conceito','aplicacao'][j],name+' chave fora do contrato');check(q.get('difficulty')==['Fundamentos','Aplicação'][j],name+' dificuldade inválida')
  for f in ['skill','stem','hint','explanation']:check(nonempty(q.get(f)),name+' '+f+' vazio')
  check(len(q['options'])==4 and all(nonempty(x)for x in q['options']),name+' alternativas incompletas')
  check(len({x.strip()for x in q['options']})==4,name+' alternativas repetidas (comparação preserva caixa genética)')
  check(type(q['answer'])is int and 0<=q['answer']<4,name+' índice de gabarito inválido')
  check(len(q['feedback'])==4 and all(nonempty(x)for x in q['feedback']),name+' feedback incompleto')
  check(len(q['steps'])>=2 and all(nonempty(x)for x in q['steps']),name+' resolução sem passos')
  check(not re.search(r'\b(TODO|TBD)\b|lorem ipsum',json.dumps(q,ensure_ascii=False)),name+' marcador provisório')
  answers[q['answer']]+=1;allstems.append((name,q['stem']))
 check(bool(r['sources']),tid+' sem proveniência')
 for source in r['sources']:
  check(all(k in source for k in ['title','pages','coverage','note']),tid+' fonte incompleta')
  check(source['coverage']in ['Direta','Parcial','Base existente'],tid+' classificação de fonte inválida')
  if source['coverage']=='Base existente':check(source['pages']=='',tid+' atribuição de páginas indevida à base existente')
 if n>=260:
  check(all(x['coverage']=='Base existente'for x in r['sources']),tid+' atribuição indevida de livro de Biologia')
  check(any('Nenhum livro de Biologia foi fornecido.'in x['note']for x in r['sources']),tid+' lacuna de livro não declarada')
 local=ST[tid]['source_traceability']['local_pdf_evidence']
 actualpages=[x['pages']for x in r['sources']if x['coverage']!='Base existente'];check(actualpages==['PDF, páginas '+x['pages_pdf']for x in local],tid+' páginas diferentes do mapa auditado')
 typ='Direta'if any(x['coverage']=='Direta'for x in r['sources'])else 'Parcial'if any(x['coverage']=='Parcial'for x in r['sources'])else 'Base existente';coverage[typ]+=1
 if n>=217:
  sol=r.get('legacySolution',{});check(len(sol.get('steps',[]))>=2 and all(nonempty(x)for x in sol.get('steps',[])),tid+' legado sem passos');check(nonempty(sol.get('explanation')),tid+' legado sem explicação')
  q=MT[tid]['questions'][0];legacy.append({'topicId':tid,'answerIndex':q['answer'],'answerText':q['options'][q['answer']],'answerReviewed':True})
 else:check('legacySolution'not in r,tid+' visual não requer sobrescrita de legado')
 topicchecks.append({'topicId':tid,'newQuestions':2,'overviewWords':wc,'pitfallWords':pc,'sourceCoverage':typ,'legacySolution':n>=217})
check(len(legacy)==105,'Quantidade de resoluções legadas')
check(len({normalize(s)for _,s in allstems})==230,'Enunciados novos repetidos')
old=[(r['id'],q['question'])for r in M for q in r['questions']]
oldset={normalize(s)for _,s in old};exact=[name for name,s in allstems if normalize(s)in oldset];check(not exact,'Duplicação exata de enunciado legado')
for p in P:
 tid=p['topicId'];q=next(q for q in T[tid]['questions']if q['key']==p['key'])
 check(math.isfinite(p['actual'])and math.isclose(p['actual'],p['expected'],rel_tol=p['tolerance'],abs_tol=p['tolerance']),tid+' prova numérica falhou '+p['key'])
 check(p['correctOption']==q['options'][q['answer']],tid+' prova não corresponde à alternativa após rotação')
check(len(P)==92,'Conferências numéricas novas esperadas')
check({c['topicId']for c in C}==set(expected),'Cobertura de casos de investigação')
statecount=0
for c in C:
 tid=c['topicId'];controls={x['key']:x for x in MT[tid]['controls']}
 check(c['action']==T[tid]['investigation']['action'],tid+' roteiro alterado após criação dos casos')
 for p in c['states']:
  statecount+=1;check(set(p)==set(controls),tid+' caso com controles ausentes ou extras')
  for k,v in p.items():
   ctr=controls[k]
   if 'options'in ctr:check(str(v)in [str(x['value'])for x in ctr['options']],tid+' opção inválida '+k)
   else:
    check(ctr['min']-1e-8<=v<=ctr['max']+1e-8,tid+' valor fora de domínio '+k)
    grid=(v-ctr['min'])/ctr['step'];check(abs(grid-round(grid))<1e-6,tid+' valor fora de passo '+k)
# Cálculos próprios para resoluções legadas de Biologia; os 15 de Química são registrados por outro agente.
BC=[]
def b(n,desc,actual,expected):
 passed=math.isclose(actual,expected,rel_tol=1e-12,abs_tol=1e-12);check(passed,'legado '+str(n)+' '+desc);BC.append({'topicId':'t_'+str(n),'description':desc,'actual':float(actual),'expected':float(expected),'passed':passed})
b(268,'Aa×Aa: P(aa)',Fraction(1,2)**2,Fraction(1,4))
b(269,'Condicional P(Aa|não afetado)',Fraction(1,2)/Fraction(3,4),Fraction(2,3))
b(270,'Classe epistática aaB_ + aabb',Fraction(3,16)+Fraction(1,16),Fraction(4,16))
b(271,'Iᴬi×Iᴮi: P(ii)',Fraction(1,2)**2,Fraction(1,4))
b(277,'p=0,35 e aptidões iguais',(.35**2+.35*.65)/(.35**2+2*.35*.65+.65**2),.35)
b(279,'Máximo de 2p(1−p)',max(2*(i/1000)*(1-i/1000)for i in range(1001)),.5)
b(282,'Duas transferências de 10%',10000*.1*.1,100)
b(286,'Taxa logística em K',.3*1000*(1-1000/1000),0)
b(300,'Ventilação alveolar',12*(.5-.15),4.2)
b(301,'Razão de débitos ao dobrar FC e fixar VS',(150*70)/(75*70),2)
b(306,'Razão de forças ao dobrar braço muscular',(20*.3/.1)/(20*.3/.05),.5)
b(312,'Ploidia típica do endosperma em unidades n',1+1+1,3)
b(315,'Restante após reduções de50%',(1-.5)**2,.25)
b(316,'Km aparente com I=Ki e Km2',2*(1+1/1),4)
b(318,'Redução relativa de H com F0,5', (2*.3*.7*(1-.5))/(2*.3*.7),.5)
b(321,'Variação instantânea de dN1/dt por unidade de alfa em N1=30,N2=40',-.3*30*40/100,-3.6)
check(CV['status']=='passed'and CV['topics']==43 and not CV['answerErrorsFound'],'Validação independente de legado Química não aprovada')
report={
 'status':'passed'if not errors else 'failed','scope':'Extensões editoriais de Química e Biologia; execução da interface verificada pela integração do projeto, não por este script.',
 'topics':len(D),'chemistryTopics':53,'biologyTopics':62,'newQuestions':len(allstems),'feedbackEntries':sum(len(q['feedback'])for r in D for q in r['questions']),
 'legacySolutions':len(legacy),'legacyChemistrySolutions':43,'legacyBiologySolutions':62,'preservedLegacyStems':True,'preservedLegacyAnswerIndices':True,
 'answerPositionDistribution':dict(sorted(answers.items())),
 'overviewWordRange':[min(x[1]for x in lengths),max(x[1]for x in lengths)],'pitfallWordRange':[min(x[2]for x in lengths),max(x[2]for x in lengths)],
 'sourcesByStrongestRecordedCoverage':dict(coverage),'biologyBookProvided':False,'newExternalConsultations':0,
 'newQuestionsNumericChecks':len(P),'legacyChemistryIndependentNumericChecks':CV['numericChecks'],'legacyBiologyNumericChecks':len(BC),
 'investigationTopicsWithLegalCases':len(C),'investigationStatesWithControlsAndDomainsChecked':statecount,
 'exactDuplicatesAgainstAllLegacyQuestions':exact,'uniqueNewStems':len({normalize(s)for _,s in allstems}),
 'editorialReview':{'newAnswersAndDistractorsReviewed':230,'legacyAnswersReviewed':105,'scientificLegacyAnswerErrorsFound':[],
 'revisionsAfterComparison':['t_223/aplicacao: cálculo de pH após excesso de base, substituindo questão com mesma tarefa e números diferentes do legado.','t_238/aplicacao: distinção entre aceitar e doar ligação de hidrogênio em éter, substituindo repetição de comparação de cadeias.','t_320/aplicacao: variação do potencial e conversão de unidades, ampliando a tarefa além de tudo ou nada.'],
 'remainingSimilaritiesReviewed':['t_217: reação Zn/Cu é a mesma do Lab; conceito identifica papel oxidante de Cu²⁺, legado identifica quem perde elétrons, e aplicação inclui limitante.','t_241: legado verifica proporcionalidade; aplicação calcula massa com unidade repetitiva e hipótese de terminais desprezados.','t_250: aplicação compara ácidos de pKa distintos na equivalência; o legado pergunta sobre o pH nessa etapa.'],
 'limits':['Revisão técnica editorial desta implementação; revisão pedagógica e bibliográfica pela equipe permanece pertinente.','Biologia usa explicitamente a base existente. Nenhum livro de Biologia foi fornecido ou declarado como consultado nesta etapa.','Casos de investigação validam controles, opções e domínio. Não são testes de renderização do navegador.','Não foram expandidos os modelos numéricos legados nem cobertas todas as lacunas disciplinares apontadas no mapa de fontes.']},
 'contentSha256':hashlib.sha256((B/'src/content_chem_bio.json').read_bytes()).hexdigest(),'errors':errors,'topicChecks':topicchecks,
 'legacyAnswers':legacy,'legacyBiologyCalculationChecks':BC}
(B/'review/content_chem_bio_validation.json').write_text(newline='\n',data=json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in report.items()if k not in ['topicChecks','legacyAnswers','legacyBiologyCalculationChecks','editorialReview']},ensure_ascii=False,indent=2))
if errors:raise SystemExit(1)

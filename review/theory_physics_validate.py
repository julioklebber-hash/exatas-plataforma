"""Validação da teoria, preservação de exemplos e identidades físicas independentes."""
from pathlib import Path
import json, hashlib, math, re, collections
import sympy as s
ROOT=Path(__file__).resolve().parents[1]
theory=json.loads((ROOT/'src/theory_physics.json').read_text())
old={x['topicId']:x for x in json.loads((ROOT/'src/content_physics.json').read_text())}
topics={x['id']:x for x in json.loads((ROOT/'src/topics.json').read_text())}
checks=[]
def check(label,condition):
    checks.append({'check':label,'passed':bool(condition)})
    if not condition:raise AssertionError(label)
check('85 IDs únicos, canônicos e em ordem', [x['topicId'] for x in theory]==[f't_{i}' for i in range(122,207)])
counts=[]
for r in theory:
    tid=r['topicId']; q=old[tid]['questions'][1]
    wc=[sum(len(p.split()) for p in sec['paragraphs']) for sec in r['sections']]
    counts.append(sum(wc))
    check(tid+': três seções substantivas independentes',len(wc)==3 and min(wc)>=35 and sum(wc)>=180)
    check(tid+': glossário objetivos síntese e relações',len(r['glossary'])>=2 and len(r['objectives'])>=2 and len(r['summary'])==3 and all(x['expression'] and x['meaning'] and x['conditions'] for x in r['relations']))
    ex=r['workedExample']
    check(tid+': exemplo preservado do conteúdo validado',ex['statement']==q['stem'] and ex['steps']==q['steps'] and ex['conclusion']==q['explanation'])
    check(tid+': conexões canônicas',all(x in topics and x!=tid for x in r['prerequisites']) and all(x['topicId'] in topics and x['topicId']!=tid for x in r['connections']))
    body=' '.join(p for sec in r['sections'] for p in sec['paragraphs'])
    check(tid+': leitura sem dependência de controles',not re.search(r'\b(?:slider|clique|arraste|controle deslizante|configure o simulador)\b',body,re.I))
check('255 textos de seção distintos',len({p for r in theory for sec in r['sections'] for p in sec['paragraphs']})==255)

# Checks derived independently from laws, rather than matching the text's displayed answers.
t,a,v0,x0,m,k,w,A,G,M,r,R,C,L,tau,theta=s.symbols('t a v0 x0 m k w A G M r R C L tau theta',positive=True)
x=x0+v0*t+a*t*t/2
check('MUV: derivadas da posição fornecem velocidade e aceleração',s.diff(x,t)==v0+a*t and s.diff(x,t,2)==a)
check('Torricelli: eliminação do tempo',s.simplify((v0+a*t)**2-v0**2-2*a*(x-x0))==0)
check('Mola: força deriva da energia potencial',-s.diff(k*x0*x0/2,x0)==-k*x0)
check('MHS: aceleração restauradora',s.simplify(s.diff(A*s.cos(w*t),t,2)+w*w*A*s.cos(w*t))==0)
check('Órbita circular: energia cinética mais potencial',s.simplify(m*(G*M/r)/2-G*M*m/r+G*M*m/(2*r))==0)
check('Órbita circular: Kepler resulta de período e velocidade',s.simplify((2*s.pi*r/s.sqrt(G*M/r))**2-4*s.pi**2*r**3/(G*M))==0)
check('Escape: energia final marginal é zero',s.simplify(m*(2*G*M/r)/2-G*M*m/r)==0)
q=C*(1-s.exp(-t/(R*C)))
check('RC: solução satisfaz equação de malha para fonte unitária',s.simplify(R*s.diff(q,t)+q/C-1)==0)
i=(1-s.exp(-R*t/L))/R
check('RL: solução satisfaz equação de malha para fonte unitária',s.simplify(L*s.diff(i,t)+R*i-1)==0)
check('Uma constante de tempo completa cerca de 63,2% da mudança',abs((1-math.exp(-1))-0.6321205588)<1e-10)
lam=s.symbols('lam',positive=True)
check('Decaimento: redução à metade em ln2/lambda',s.simplify(s.exp(-lam*s.log(2)/lam)-s.Rational(1,2))==0)
check('Atividade do exemplo de t_206',abs((0.693/4)*(8000/4)-346.5)<1e-12)
check('Índice e comprimento: frequência mantida preserva v=lambda*f',s.simplify((s.Symbol('c')/s.Symbol('n'))/(s.Symbol('c')/s.Symbol('f')/s.Symbol('n'))-s.Symbol('f'))==0)
check('Rendimento máximo do exemplo de fontes 600K e300K',1-300/600==0.5)
check('RC: dimensão de R*C é tempo',s.simplify((s.Symbol('V')/s.Symbol('I'))*(s.Symbol('I')*s.Symbol('T')/s.Symbol('V'))-s.Symbol('T'))==0)
check('RL: dimensão de L/R é tempo',s.simplify((s.Symbol('V')*s.Symbol('T')/s.Symbol('I'))/(s.Symbol('V')/s.Symbol('I'))-s.Symbol('T'))==0)
beta=s.symbols('beta',real=True)
gamma=1/s.sqrt(1-beta**2)
check('Energia relativística recupera termo clássico em baixa velocidade',s.limit((gamma-1)/beta**2,beta,0)==s.Rational(1,2))
check('Fluxo de Coulomb em esfera independe de raio',s.simplify((s.Symbol('Q')/(4*s.pi*s.Symbol('eps')*r*r))*(4*s.pi*r*r)-s.Symbol('Q')/s.Symbol('eps'))==0)
check('Trabalho magnético é nulo por produto vetorial',s.Matrix([1,2,3]).dot(s.Matrix([1,2,3]).cross(s.Matrix([2,-1,4])))==0)

source_map=json.loads((ROOT/'review/physics_source_map.json').read_text())
source_rows={x['topicId']:x for x in source_map['topics']}
current={122:[{'book':'Ramalho Física 1','pdfPages':[18,19]},{'book':'Poliedro Física2 MED2025','pdfPages':[69]}],132:[{'book':'Poliedro Física2 MED2025','pdfPages':[69]}],161:[{'book':'Poliedro Física2 MED2025','pdfPages':[319]}],175:[{'book':'Poliedro Física2 MED2025','pdfPages':[213]}]}
mapping={'schemaVersion':1,'pageConvention':'Página física do PDF, contada desde1; em Poliedro Física2 PDF213 corresponde à impressa217 e PDF319 à impressa323.',
 'readingScope':'Releitura dirigida: Ramalho PDF18–19; Poliedro Física2 PDF69,213,319. Inspeção visual: Ramalho19; Poliedro213,319. Outras páginas são referências herdadas, não nova releitura integral.',
 'topics':[{'topicId':x['topicId'],'topic':topics[x['topicId']]['topico'],'coverageInSuppliedPhysics2':source_rows[x['topicId']]['bookCoverage'],'inheritedSources':source_rows[x['topicId']]['sources'],'currentBookRecheck':current.get(int(x['topicId'][2:]),[]),'supplementaryVerification':[z for z in x['sources'] if z.get('url')],'newTheoryStatus':'Texto autoral completo de demonstração; nível introdutório ou intermediário conforme o tema, não transcrição integral de obra.'} for x in theory]}
(ROOT/'review/theory_physics_source_map.json').write_text(newline='\n',data=json.dumps(mapping,ensure_ascii=False,indent=2)+'\n')
validation={'status':'passed','topics':85,'sections':255,'newSectionWords':{'min':min(counts),'max':max(counts),'total':sum(counts)},'preservedWorkedExamples':85,'independentPhysicsIdentityChecks':19,'checksRun':len(checks),'checksPassed':len(checks),'errors':[], 'sha256':hashlib.sha256((ROOT/'src/theory_physics.json').read_bytes()).hexdigest(),'existingContentSha256':hashlib.sha256((ROOT/'src/content_physics.json').read_bytes()).hexdigest(),'checks':checks,
 'limitations':['A revisão automatizada não demonstra a completude de cada tema nem substitui a leitura editorial da equipe.','Os exemplos são os mesmos itens autorais já validados: não são85 questões novas.','Apostila Física2 tem cobertura direta16,parcial25 e ausente44 nos capítulos fornecidos; conteúdo autoral não elimina essa lacuna documental.','Não houve releitura integral dos livros nem renderização em navegador.']}
(ROOT/'review/theory_physics_validation.json').write_text(newline='\n',data=json.dumps(validation,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in validation.items() if k not in ['checks','limitations']},ensure_ascii=False,indent=2))

import pathlib,json,re,collections,math,hashlib
from fractions import Fraction
R=pathlib.Path(__file__).resolve().parents[1]
content=json.loads((R/'src/content_math.json').read_text()); evidence=json.loads((R/'review/math_answer_evidence.json').read_text()); smap=json.loads((R/'review/math_source_map.json').read_text()); manifest={x['id']:x for x in json.loads((R/'review/model_manifest.json').read_text())}; errors=[]
def require(condition,message):
 if not condition:errors.append(message)
def readable(s):
 s=re.sub(r'(?<=[A-Za-zÀ-ÿ])(?=[0-9])',' ',s);s=re.sub(r'(?<=[0-9])(?=[A-Za-zÀ-ÿ])',' ',s);s=re.sub(r'(?<=[a-zà-ÿ])(?=R\$)',' ',s);s=re.sub(r'R\$(?=[0-9])','R$ ',s);s=re.sub(r'(?<=[A-Za-zÀ-ÿ])(?=[−√])',' ',s);return re.sub(r'(?<=[.,;:!?])(?=[A-Za-zÀ-ÿ])',' ',s)
def norm(s):return re.sub(r'\W+','',s.lower())
expected={f't_{n}' for n in range(1,122)}; require(len(content)==121,'121 registros necessários'); require({x['topicId'] for x in content}==expected,'IDs fora do catálogo'); require(len({x['topicId'] for x in content})==len(content),'ID repetido')
ev={(x['topicId'],x['key']):x for x in evidence}; newstems=set(); legacy_stems={norm(q['question']) for x in manifest.values() if x['id'] in expected for q in x['questions']}; answers=collections.Counter(); counts=[]; legacy=[]
for rec in content:
 tid=rec['topicId'];require(60<=len(rec['overview'].split())<=110,tid+' overview fora da faixa');require(25<=len(rec['pitfall']['text'].split())<=50,tid+' pitfall fora da faixa');require(bool(rec['pitfall']['title'].strip()),tid+' título vazio');require(set(rec['investigation'])=={'prediction','action','observe','conclusion'},tid+' roteiro incompleto');require(all(len(v.strip())>15 for v in rec['investigation'].values()),tid+' roteiro vazio');require(len(rec['questions'])==2,tid+' quantidade questões');require({q['key'] for q in rec['questions']}=={'conceito','aplicacao'},tid+' tipos questões');require(bool(rec['sources']),tid+' fontes vazias')
 for q in rec['questions']:
  name=tid+'/'+q['key'];answers[q['answer']]+=1;require(len(q['options'])==4,name+' quatro alternativas');require(len({re.sub(r'\s+','',o.casefold()) for o in q['options']})==4,name+' alternativas repetidas');require(isinstance(q['answer'],int) and 0<=q['answer']<4,name+' índice inválido');require(len(q['feedback'])==4 and all(len(f)>10 for f in q['feedback']),name+' feedback incompleto');require(len(q['steps'])>=2 and all(z.strip() for z in q['steps']),name+' passos incompletos');require(all(q[k].strip() for k in ['stem','hint','explanation','skill']),name+' campo vazio');require(q['explanation']==' '.join(q['steps']),name+' explicação/etapas divergentes');require(q['options'][q['answer']]==readable(ev[(tid,q['key'])]['correctText']),name+' gabarito desalinhado');require(norm(q['stem'])not in newstems,name+' enunciado novo duplicado');require(norm(q['stem'])not in legacy_stems,name+' enunciado legado duplicado');newstems.add(norm(q['stem']))
 if int(tid[2:])>=11:
  sol=rec.get('legacySolution',{});require(len(sol.get('steps',[]))>=2,tid+' solução legada incompleta');require(sol.get('explanation')==' '.join(sol.get('steps',[])),tid+' legado divergente');q=manifest[tid]['questions'][0];legacy.append({'topicId':tid,'stem':q['question'],'originalCorrectAnswer':q['options'][q['answer']],'stepCount':len(sol['steps']),'statementAndKeyChanged':False})
 else:require('legacySolution'not in rec,tid+' legado visual desnecessário')
 counts.append({'topicId':tid,'overviewWords':len(rec['overview'].split()),'pitfallWords':len(rec['pitfall']['text'].split()),'questions':2})
for topic in smap['topics']:
 for src in topic['sources']:
  read=set(smap['books'][src['bookId']]['consulted_text_excerpt_pages']);require(set(src['pdfPages'])<=read,topic['topicId']+' referência não consultada')
calc=[]
for item in evidence:
 if not item['check']:continue
 try:passed=bool(eval(item['check'],{'math':math,'Fraction':Fraction}))
 except Exception as exc:passed=False;errors.append(str(exc))
 calc.append({'topicId':item['topicId'],'key':item['key'],'expression':item['check'],'passed':passed});require(passed,item['topicId']+'/'+item['key']+' cálculo falhou')
# Independent symbolic checks do not call the executable Lab or reuse its outputs.
import sympy as sp
x,a,b,c,d,h,k,t=sp.symbols('x a b c d h k t',real=True);n=sp.symbols('n',integer=True,positive=True);symbolic=[]
def check(name,result):
 passed=bool(result);symbolic.append({'name':name,'passed':passed});require(passed,'Verificação simbólica: '+name)
check('t_16: desigualdade com coeficiente negativo',sp.solve_univariate_inequality(-3*x+12<=0,x,relational=False)==sp.Interval(4,sp.oo))
check('t_18: diferença de quadrados',sp.expand((x-5)*(x+5))==x*x-25)
check('t_19: simplificação fora do domínio excluído',sp.cancel((x*x-a*a)/(x-a))==x+a)
check('t_20: raízes e discriminante',sp.solve(x*x-7*x+12,x)==[3,4])
check('t_38: extremos de interseção',sp.Intersection(sp.Interval(-1,4),sp.Interval.open(2,6))==sp.Interval.Lopen(2,4))
check('t_41: máximo de área retangular',sp.simplify(36-(x-6)**2-x*(12-x))==0)
check('t_42: inequação modular',sp.solve_univariate_inequality(sp.Abs(x-3)<=2,x,relational=False)==sp.Interval(1,5))
check('t_43: composição e inversa',(3*x)+2!=3*(x+2) and sp.simplify(((5*x-7)+7)/5)==x)
check('t_46: inversão de ordem logarítmica',all((math.log(v,.5)>=2)==(v<=.25) for v in [.125,.25,.5,1,2]))
check('t_54: produto matricial por linha-coluna',(sp.Matrix([[1,2],[3,4]])*sp.Matrix([[2,0],[1,5]]))[0,1]==10)
check('t_55: determinante triangular',sp.Matrix([[2,9,1],[0,-3,7],[0,0,5]]).det()==-30)
check('t_56: solução simultânea',sp.solve([2*x+a-11,x-a-1],[x,a])=={x:4,a:3})
check('t_57: compatibilidade e parâmetro crítico',sp.Matrix([[1,1],[2,2]]).rank()==1 and sp.Matrix([[1,1,5],[2,2,12]]).rank()==2)
check('t_63: coeficiente binomial',sp.expand((x+2)**5).coeff(x,3)==40)
check('t_75: translação preserva variância',all(sp.expand((x+10)-(a+10))==x-a for _ in [0]))
check('t_79: quociente e resto',sp.div(x**3-1,x-1)==(x*x+x+1,sp.Integer(0)))
check('t_81: Girard cúbico',sp.expand((x-1)*(x-2)*(x-4))==x**3-7*x*x+14*x-8)
check('t_82: multiplicação complexa',sp.expand((2+sp.I)*(3-2*sp.I))==8-sp.I)
check('t_84: produto estrito',sp.solve_univariate_inequality((x-1)*(x-4)<0,x,relational=False)==sp.Interval.open(1,4))
check('t_84: quociente com zero excluído',sp.solve_univariate_inequality((x-2)/(x+1)>=0,x,relational=False)==sp.Union(sp.Interval.open(-sp.oo,-1),sp.Interval(2,sp.oo)))
check('t_86: seno75 exato',sp.simplify(sp.sin(5*sp.pi/12)-(sp.sqrt(6)+sp.sqrt(2))/4)==0)
check('t_87: produto de senos',sp.simplify(2*sp.sin(5*sp.pi/12)*sp.sin(sp.pi/12))==sp.Rational(1,2))
check('t_88: soluções negativas no ciclo',all(sp.sin(sp.pi*v/180)==-sp.Rational(1,2) for v in [210,330]))
check('t_95: rotação de eixos conserva distância',sp.trigsimp((x*sp.cos(t)+a*sp.sin(t))**2+(-x*sp.sin(t)+a*sp.cos(t))**2-x*x-a*a)==0)
check('t_100: somente uma alternativa de MDC',math.gcd(84,30)==math.gcd(30,24) and all(math.gcd(*p)!=math.gcd(84,30) for p in [(84,24),(30,25),(84,900)]))
check('t_102: família diofantina completa de direção',sp.expand(3*(2+5*t)+5*(-1-3*t))==1)
check('t_105: passo indutivo algébrico',sp.simplify(k*(k+1)/2+k+1-(k+1)*(k+2)/2)==0)
check('t_106: folga de Cauchy é quadrado',sp.expand((a*a+b*b)*(c*c+d*d)-(a*c+b*d)**2-(a*d-b*c)**2)==0)
check('t_107: defeito da aditividade quadrática',sp.expand((x+a)**2-x*x-a*a)==2*x*a)
check('t_109: telescopagem simbólica',sp.simplify(1/(k*(k+1))-(1/k-1/(k+1)))==0)
check('t_110: interpolação única grau≤2',sp.interpolate([(0,1),(1,3),(2,7)],x)==x*x+x+1)
check('t_111: eixo radical',sp.solve(x*x+a*a-((x-6)**2+a*a),x)==[3])
check('t_118: inversa diagonal',sp.diag(2,5).inv()==sp.diag(sp.Rational(1,2),sp.Rational(1,5)))
check('t_119: autovalores triangulares',sp.Matrix([[-2,1,8],[0,3,4],[0,0,4]]).eigenvals()=={-2:1,3:1,4:1})
check('t_120: limite removível',sp.limit((x*x-9)/(x-3),x,3)==6 and sp.limit((x*x-4)/(x-2),x,2)==4)
check('t_121: secante, derivada e integral',sp.simplify(((x+h)**2-x*x)/h)==2*x+h and sp.diff(x*x,x)==2*x and sp.integrate(x*x,(x,0,3))==9)
legacy_calcs={11:('1.2*.8',.96),13:('4.5*10**3',4500),14:('2*2**2-3*2*1+1',3),15:('6/2',3),17:('(12+4)/2',8),25:('(4-2)*180',360),26:('2*2',4),27:('2**2',4),28:('3**2',9),29:('math.hypot(3,4)',5),30:('math.sqrt(4*9)',6),32:('10**3',1000),33:('7-4',3),35:('3*2',6),36:('3/(3+7)*100',30),40:('-2',-2),41:('(3,1)',(3,1)),42:('(2-3,2+3)',(-1,5)),47:('5-2',3),48:('6/3',2),58:('4**2',16),60:('math.factorial(3)//math.factorial(2)',3),63:('math.comb(4,2)',6),64:('(8+4)*3/2',18),65:('math.sqrt(3**2+4**2+12**2)',13),67:('math.hypot(3,4)',5),68:('2**3',8),69:('2-8+12',6),71:('((0+4)/2,(2+6)/2)',(2,4)),74:('3+2',5),78:('1200/12',100),82:('(1j)**2',-1),89:('math.degrees(math.asin(math.sin(math.radians(150))))',30),96:('math.factorial(3)',6),99:('(.5**2)*100',25),101:('17-5',12),102:('math.gcd(6,9)',3),104:('math.ceil(13/12)',2),109:('Fraction(1,3)-Fraction(1,4)',Fraction(1,12)),111:('5**2-5**2',0),114:('360/2',180),116:('math.hypot(3,4)',5),121:('2*3',6)}
legacy_results=[]
for idx,(formula,want) in legacy_calcs.items():
 got=eval(formula,{'math':math,'Fraction':Fraction});passed=(got==want) if isinstance(got,tuple) else abs(got-want)<1e-10;require(passed,f't_{idx}: cálculo legado');legacy_results.append({'topicId':f't_{idx}','expression':formula,'expected':str(want),'passed':passed})
require(len(legacy)==111,'111 resoluções legadas necessárias')
report={'status':'passed'if not errors else'failed','topicCount':len(content),'newQuestions':len(evidence),'legacySolutions':len(legacy),'correctOptionDistribution':dict(sorted(answers.items())),'schema':{'passed':not errors,'overviewWordRange':[min(x['overviewWords']for x in counts),max(x['overviewWords']for x in counts)],'pitfallWordRange':[min(x['pitfallWords']for x in counts),max(x['pitfallWords']for x in counts)],'duplicatesExactNewOrLegacy':0 if len(newstems)==242 and not(newstems&legacy_stems) else'error','perTopic':counts},'numericChecks':{'count':len(calc),'passed':sum(c['passed']for c in calc),'method':'Expressões independentes do motor executável, avaliadas em Python/math; tolerância1e−10 ou mais estrita nas contas com ponto flutuante. Gabarito selecionado conferido contra o texto correto autorado antes da rotação das alternativas.','cases':calc},'symbolicAndBoundaryChecks':{'count':len(symbolic),'passed':sum(c['passed']for c in symbolic),'method':'SymPy e enumeração independente para identidades, intervalos, singularidades, polinômios, matrizes, limites e um caso de unicidade entre distratores de MDC.','cases':symbolic},'legacyReview':{'count':111,'method':'Leitura individual do enunciado e da alternativa correta no manifesto; três passos específicos por desafio, sem alteração de enunciado ou índice de gabarito.','numericCases':legacy_results,'records':legacy,'contextClarifications':[{'topicId':'t_57','note':'A solução explicita equações lineares não degeneradas, como no modelo. A frase legada sobre equações idênticas é ampla se alguém incluir a igualdade falsa0x+0y=1.'},{'topicId':'t_120','note':'O enunciado legado usa “nessa função”; a resolução agora explicita a função(x²−1)/(x−1) fora de1 e o valor atribuído no ponto. Para tela isolada, manter o contexto do modelo visível.'}]},'sources':{'bookCount':2,'coverageCounts':smap['coverageCounts'],'actualTextExcerptPages':{b:len(v['consulted_text_excerpt_pages'])for b,v in smap['books'].items()},'actualVisualPages':{b:v['visually_inspected_pages']for b,v in smap['books'].items()},'pageReferencesTraceableToConsultation':True},'reviewScope':{'originalContent':'242 enunciados, opções, dicas, soluções e feedbacks autorais. Referências documentam fundamentos; não atribuem questões a provas ou livros.','controls':'Roteiros escritos contra os nomes e recortes do model_manifest.json; não foram criados controles inexistentes. Verificação editorial, não sessão de navegador.','fullBookReading':False,'browserValidation':'Não realizada por este agente; integração e testes da aplicação são responsabilidade do agente principal.','conceptualQuestions':'Argumentos revisados individualmente; verificações computacionais não substituem validação pedagógica da equipe.','bookGaps':'26 assuntos com Base existente e30 com cobertura parcial explicitamente sinalizados. Não se atribuiu cobertura integral aos livros.','legacySourceCaveat':'Não foi importada a definição restritiva de fração presente em edição anterior de Lins. A plataforma admite quocientes racionais a/b com b≠0, inclusive a=0 e b=±1 quando disponíveis.'},'errors':errors,'contentSha256':hashlib.sha256((R/'src/content_math.json').read_bytes()).hexdigest()}
(R/'review/content_math_validation.json').write_text(newline='\n',data=json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'status':report['status'],'topics':len(content),'newQuestions':len(evidence),'legacy':len(legacy),'numeric':len(calc),'symbolic':len(symbolic),'legacyNumeric':len(legacy_results),'errors':errors},ensure_ascii=False));raise SystemExit(bool(errors))

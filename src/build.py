from pathlib import Path
import re, json, hashlib, subprocess, sys

SRC=Path(__file__).resolve().parent
ROOT=SRC.parent
DRAFT='--draft' in sys.argv
ROOT.joinpath('review').mkdir(exist_ok=True)
subprocess.run(['node',str(SRC/'compile_content.js')]+(['--draft'] if DRAFT else []),check=True)
subprocess.run([sys.executable,str(SRC/'compile_theory.py')],check=True)
source=SRC/'platform_observatorio_original.html'
s=source.read_text(encoding='utf-8')
def once(old,new,count=1):
    global s
    got=s.count(old)
    if got!=count: raise ValueError(f'Expected {count}, found {got}: {old[:130]}')
    s=s.replace(old,new)

# Preserve the complete Observatório shell and existing scientific code.
auth_callback=(SRC/'tutor_auth_callback.js').read_text()
if '</script' in auth_callback.lower(): raise ValueError('Unexpected closing tag in authentication bootstrap')
once('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n<script id="tutor-auth-callback">\n'+auth_callback+'\n</script>')
once('</head>','<style id="questions-design">\n'+(SRC/'questions.css').read_text()+'\n</style>\n</head>')
once('</head>','<style id="study-experience-design">\n'+(SRC/'experience_polish.css').read_text()+'\n'+(SRC/'study_experience.css').read_text()+'\n</style>\n</head>')
once('</head>','<style id="reference-design">\n'+'\n'.join((SRC/name).read_text() for name in ['reference_shell.css','reference_learning.css','reference_home.css'])+'\n</style>\n</head>')
once('</head>','<style id="theory-design">\n'+(SRC/'theory.css').read_text()+'\n</style>\n</head>')
def tutor_chat_css(css):
    # The tutor's styles are scoped to Labs; reuse them inside the Tutor tab.
    out,i,n=[],0,len(css)
    while i<n:
        j=css.find('{',i)
        if j<0: break
        head=css[i:j].strip()
        if head.startswith('@'):
            depth,k=1,j+1
            while depth and k<n:
                depth+=1 if css[k]=='{' else -1 if css[k]=='}' else 0
                k+=1
            inner=tutor_chat_css(css[j+1:k-1])
            if inner: out.append(head+'{'+inner+'}')
            i=k
        else:
            k=css.find('}',j)
            if '.tu-' in head and '#labsRoot' in head: out.append(head.replace('#labsRoot','#tutorChatRoot')+css[j:k+1])
            i=k+1
    return '\n'.join(out)
chat_css=tutor_chat_css((SRC/'theory.css').read_text(encoding='utf-8')+'\n'+(SRC/'app_shell.css').read_text(encoding='utf-8'))
once('</head>','<style id="tutor-home-design">\n'+chat_css+'\n'+(SRC/'tutor_home.css').read_text(encoding='utf-8')+'\n</style>\n</head>')
once('</head>','<style id="lab-scenes-design">\n'+(SRC/'lab_scenes.css').read_text(encoding='utf-8')+'\n</style>\n</head>')
once('</head>','<style id="app-shell-design">\n'+(SRC/'app_shell.css').read_text(encoding='utf-8')+'\n</style>\n</head>')
engine_end=s.index('</script>',s.index('<script id="labs-engine">'))+len('</script>')
scene_modules=['vendor_three.js','lab_scene_visual3d.js','lab_scene_desempenho3d.js','lab_scene_engine.js','lab_scene_kit.js','lab_scene_kits3d.js']+sorted(p.name for p in SRC.glob('lab_scenes_*.js'))+['lab_scene_attach.js']
modules=['compiled_content.js','editorial_corrections.js','questions_core.js','study_route_core.js','tutor_plan_core.js','np_plan_bridge.js','np_art.js','activity_insights.js','gamificacao.js','labs_expansion.js',*scene_modules,'questions_ui.js','compiled_theory.js','theory_core.js','theory_ui.js','tutor_client.js','tutor_ui.js','app_shell.js']
inject='\n<script id="questions-and-curriculum">\n'+'\n'.join((SRC/name).read_text() for name in modules)+'\n</script>\n'
s=s[:engine_end]+inject+s[engine_end:]

# Connect the question workspace to navigation, subject trails, and the home page.
once("['Labs','Laboratórios','labs'],['Simulados','Simulados','chart']","['Labs','Laboratórios','labs'],['Questões','Questões','layers'],['Simulados','Simulados','chart']")
once("      else if (activeTab === 'Labs') main.innerHTML = '<div id=\"labsRoot\"></div>';","      else if (activeTab === 'Labs') main.innerHTML = '<div id=\"labsRoot\"></div>';\n      else if (activeTab === 'Questões') main.innerHTML = '<div id=\"questionsRoot\"></div>';")
once("      if (activeTab === 'Labs') window.ExatasLabs.mount(document.getElementById('labsRoot'), labsBridge);","      if (activeTab === 'Labs') window.ExatasLabs.mount(document.getElementById('labsRoot'), labsBridge);\n      if (activeTab === 'Questões') window.ExatasQuestionUI.mount(document.getElementById('questionsRoot'), questionsBridge);")
once("    function renderApp() {\n      window.ExatasLabs.stop();","    function renderApp() {\n      window.ExatasQuestionUI.detach();\n      window.ExatasLabs.stop();")
once("    function renderApp() {\n      window.ExatasQuestionUI.detach();", "    function renderApp() {\n      window.ExatasTheoryUI.detach();\n      window.ExatasTutorUI.detach();\n      window.ExatasQuestionUI.detach();")
once('<section class="lx-universes">','${renderQuestionsHome()}<section class="lx-universes">')
once('<div class="lx-topic-actions"><button','<div class="lx-topic-actions">${window.EXATAS_LABS[t.id]?`<button class="lx-button lx-secondary q-topic-practice" onclick="window.__openQuestions(\'${t.id}\')" aria-label="Resolver questões de ${escapeHtml(t.topico)}">${lxIcon(\'layers\')} Questões</button>`:\'\'}<button')

# Replace the old one-off Labs counter with the common, idempotent bridge.
start=s.index("    if(!state.labAttempts||typeof state.labAttempts!=='object'")
end=s.index('    // Inicialização',start)
s=s[:start]+(SRC/'platform_questions_bridge.js').read_text()+'\n\n'+(SRC/'study_experience.js').read_text()+'\n\n'+(SRC/'reference_home.js').read_text()+'\n\n'+(SRC/'tutor_home.js').read_text(encoding='utf-8')+'\n\n'+(SRC/'novo_painel.js').read_text(encoding='utf-8')+'\n\n'+(SRC/'estudo_plus.js').read_text(encoding='utf-8')+'\n\n'+s[end:]
once('          state = parsed;\n          window.ExatasLabs.catalog();','          state = parsed;\n          initializeQuestionState();\n          window.ExatasQuestionUI.prepareTopic(\'\');\n          window.ExatasLabs.catalog();')
once("state = { config: cloneDeep(DEFAULT_CONFIG), topics: buildInitialTopics(), studyLog: [], simulados: [], labs: {version:2,records:{}} };","state = { config: cloneDeep(DEFAULT_CONFIG), topics: buildInitialTopics(), studyLog: [], simulados: [], labs: {version:2,records:{}} };\n              initializeQuestionState();\n              window.ExatasQuestionUI.prepareTopic('');")
once("          if (!parsed.config || !Array.isArray(parsed.topics)) throw new Error('Formato inválido');", """          if (!parsed || typeof parsed.config !== 'object' || !parsed.config || Array.isArray(parsed.config) || !Array.isArray(parsed.topics)) throw new Error('Formato inválido');
          const canonical = new Map(window.EXATAS_TOPICS.map(t=>[t.id,t]));
          const received = new Set();
          if(parsed.topics.length !== canonical.size) throw new Error('Catálogo incompleto');
          for(const topic of parsed.topics){
            if(!topic || !canonical.has(topic.id) || received.has(topic.id) || topic.materia !== canonical.get(topic.id).materia) throw new Error('Catálogo incompatível');
            received.add(topic.id);
            for(const key of ['exercicios','acertos','horasEstudadas'])if(topic[key] !== undefined && (!Number.isFinite(Number(topic[key])) || Number(topic[key]) < 0)) throw new Error('Progresso inválido');
            if(Number(topic.acertos||0)>Number(topic.exercicios||0)) throw new Error('Contagem inválida');
          }""")
once("      reader.onload = (ev) => {\n        try {\n          const parsed = JSON.parse(ev.target.result);", "      reader.onload = (ev) => {\n        const previousState = state, previousWhatIf = {...whatIf};\n        try {\n          const parsed = JSON.parse(ev.target.result);")
once("          saveState();\n          renderApp();\n          showToast('Backup JSON importado com sucesso!');", "          renderApp();\n          saveState();\n          showToast('Backup JSON importado com sucesso!');")
once("        } catch (err) {\n          showToast('Arquivo JSON inválido.', 'error');", "        } catch (err) {\n          if(state !== previousState){state = previousState;whatIf = previousWhatIf;try{if(previousSaved===null)localStorage.removeItem(STORAGE_KEY);else localStorage.setItem(STORAGE_KEY,previousSaved);}catch(e){}renderApp();}\n          showToast('Backup inválido ou incompatível. Confira se contém os 321 assuntos e seus dados de progresso. O estado atual foi preservado.', 'error');")
once("document.getElementById('btnExportJSON').addEventListener('click', () => {\n      const blob", "document.getElementById('btnExportJSON').addEventListener('click', () => {\n      window.Labs30.flush();\n      const blob")
once("      window.Labs30.flush();\n      const blob", "      window.ExatasTheoryUI.flush();\n      window.Labs30.flush();\n      const blob")

# One question ID connects the central bank and the existing Labs practice.
once("questionId:'visual_'+i,correct:a===session.spec.questions[i].answer", "questionId:'visual_'+i,choice:a,correct:a===session.spec.questions[i].answer")
once("questionId:'challenge',correct:current.choice===s.challenge.answer", "questionId:'challenge',choice:current.choice,correct:current.choice===s.challenge.answer")
once("const area=topic.materia==='Matemática'?'math':topic.materia==='Física'?'physics':'chemistry';","const area=topic.materia==='Matemática'?'math':topic.materia==='Física'?'physics':topic.materia==='Biologia'?'biology':'chemistry';")
once('<div class="v-lab v-${area}">','<div class="v-lab v-${area}" data-subject="${esc(topic.materia)}">')
once('Arraste as alças ou toque nos elementos destacados. Use também o teclado. Em telas pequenas, deslize a cena para os lados.','${esc(spec.interactionNote||\'Arraste as alças ou toque nos elementos destacados. Use também o teclado. Em telas pequenas, deslize a cena para os lados.\')}')

# Add authored inquiry and a direct question-bank entry to every enhanced Lab.
needle='      <section id="vPanel_experiment"'
section='''      ${spec.extension?`<section class="v-investigation"><p class="v-section-label">INVESTIGAÇÃO GUIADA</p><h2>Antes de mexer, faça uma previsão.</h2><p>${esc(spec.extension.investigation.prediction)}</p><details><summary>Ver roteiro de investigação</summary><p><strong>Experimente.</strong> ${esc(spec.extension.investigation.action)}</p><p><strong>Observe.</strong> ${esc(spec.extension.investigation.observe)}</p><p><strong>Interprete.</strong> ${esc(spec.extension.investigation.conclusion)}</p></details></section>`:''}
'''
once(needle,section+needle)
once('<div id="vLearningStatus" class="v-model-note" role="status"></div></div></section>','<div id="vLearningStatus" class="v-model-note" role="status"></div><div class="q-lab-link"><div><strong>Continue na área Questões</strong><p>Resolva aplicações deste assunto, veja as resoluções e acompanhe suas revisões.</p></div><button type="button" id="vQuestionBank" class="q-button q-primary">Resolver questões →</button></div></div></section>')
once("    $('labBack').onclick=()=>{stop();nav.catalog();};", "    $('labBack').onclick=()=>{stop();nav.catalog();};\n    $('vQuestionBank').onclick=()=>{stop();window.__openQuestions(topic.id);};")
once('<article class="v-question"><div class="v-question-title">','<article class="v-question">${q.context?`<div class="q-context"><strong>Dados do cenário</strong>${esc(q.context)}</div>`:\'\'}<div class="v-question-title">')

# The new catalog introduces the complete curriculum rather than the previous pilot.
once('30 bancadas para entender vendo e fazendo','321 laboratórios conectados à prática')
once('Os 10 primeiros assuntos de Matemática, Física e Química: demonstrações, aula interna, exemplos e prática guiada.','Matemática, Física, Química e Biologia: investigação, explicação, exemplo resolvido e questões no mesmo lugar.')
once("${ui.enhanced?'Ver todos os 321 assuntos':'Explorar as 30 bancadas visuais →'}","Abrir o banco de questões →")
once("$('labVisualOnly').onclick=()=>{ui.enhanced=!ui.enhanced;Object.assign(ui,{subject:'',module:'',q:'',status:'all',page:1,level:''});renderCatalog();};","$('labVisualOnly').onclick=()=>window.__openQuestions();")
once("version:'3.0.0-visual30'","version:'4.0.0-questions321'",count=2)

# Replace predefined stages and external-score registration with the new experience.
def remove_region(first,last):
    global s
    left=s.index(first)
    right=s.index(last,left+len(first))
    s=s[:left]+s[right:]
remove_region('    // --- ABA SIMULADOS ---','    // --- ABA 7: CONFIGURAÇÕES ---')
remove_region('    const ROTEIRO_FASES = [','    // =========================================================================\n    // 2. UTILITÁRIOS DE DATA')
remove_region('    // --- ABA 8: ROTEIRO ---','    // =========================================================================\n    // 9. BINDING DE EVENTOS DINÂMICOS POR ABA')
remove_region('    function renderTheoryPracticeBalance(data) {','    function renderHeatmap12Weeks(data) {')
remove_region("      if (activeTab === 'Simulados') {\n        const sSearch", "      if (SUBJECTS.some(s => s.id === activeTab)) {")
once('    function bindTabEvents() {','    function bindTabEvents() {\n      bindStudyExperienceEvents();')
# Every Lab scene goes through the shared 2D/3D painter.
once("$('vScene').innerHTML=session.spec.draw(clone(session.params),r);", "window.ExatasScenes.paint($('vScene'),session.topic.id,clone(session.params),r,()=>session.spec.draw(clone(session.params),r));")
once('window.Labs30?.stop();if(animation!==null)', 'window.Labs30?.stop();window.ExatasScenes?.release();if(animation!==null)')
# A dedicated Tutor tab: learning wishes, daily/weekly schedule and the tutor chat.
once("      chevron:'<path d=\"m9 5 7 7-7 7\"/>'\n    };", "      chevron:'<path d=\"m9 5 7 7-7 7\"/>',\n      spark:'<path d=\"M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>'\n    };")
once("['Plano da semana','Plano semanal','calendar'],...SUBJECTS", "['Plano da semana','Plano semanal','calendar'],['Tutor','Tutor IA','spark'],...SUBJECTS")
once("${i===2?'<span class=\"lx-nav-label lx-disc-label\">UNIVERSOS DE ESTUDO</span>':''}${i===6?", "${i===3?'<span class=\"lx-nav-label lx-disc-label\">UNIVERSOS DE ESTUDO</span>':''}${i===7?")
once("const labels={'Painel':'Visão geral',", "const labels={'Tutor':'Tutor IA','Painel':'Visão geral',")
once("      else if (activeTab === 'Roteiro') main.innerHTML = renderRoteiro(data);", "      else if (activeTab === 'Roteiro') main.innerHTML = renderRoteiro(data);\n      else if (activeTab === 'Tutor') main.innerHTML = renderTutorHome(data);")
once('      bindStudyExperienceEvents();', '      bindStudyExperienceEvents();\n      bindTutorHomeEvents();\n      bindNovoPainel();')

# New learners start without an inferred exam target or seeded study activity.
once("      provaAlvo: 'ITA/IME',","      provaAlvo: '',")
once('            status = statusMatch[1].trim();','            // Seed annotations are not records of learner activity.')
once('<select id="headerProvaAlvo" aria-label="Selecionar prova-alvo">','<select id="headerProvaAlvo" aria-label="Selecionar foco de estudos"><option value="">Todos os conteúdos</option>')
once('<option value="ENEM" ${cfg.provaAlvo', '<option value="" ${!cfg.provaAlvo ? \'selected\' : \'\'}>Todos os conteúdos</option>\n                  <option value="ENEM" ${cfg.provaAlvo')
once("<select id=\"simProvaAlvo\">${['ENEM','Vestibulares','ITA/IME']", "<select id=\"simProvaAlvo\"><option value=\"\" ${!whatIf.provaAlvo?'selected':''}>Todos os conteúdos</option>${['ENEM','Vestibulares','ITA/IME']")
once("document.getElementById('lxHeaderGoal').textContent=state.config.provaAlvo;", "document.getElementById('lxHeaderGoal').textContent=state.config.provaAlvo||'Todos os conteúdos';")
s=s.replace('${escapeHtml(cfg.provaAlvo)}', "${escapeHtml(cfg.provaAlvo||'Todos os conteúdos')}")
once('<h3>Equilíbrio entre teoria e questões</h3>${renderTheoryPracticeBalance(data)}', '<h3>Como seu tempo foi distribuído</h3>${renderTheoryPracticeBalance(data)}')
once('Restaurar Planilha Original','Restaurar estado inicial')
once('Apaga alterações, horas estudadas, simulados, configurações e progresso dos Labs, incluindo favoritos e descobertas, voltando ao estado inicial dos 321 tópicos.','Apaga progresso, horas, respostas, rascunhos, treinos, questões importadas, registros anteriores e preferências, voltando ao estado inicial dos 321 assuntos.')
once('Planilha restaurada para o padrão original.','Plataforma restaurada ao estado inicial.')
once('segue a regra original da planilha (desconta apenas ao marcar como Dominado).','desconta a carga apenas quando o assunto é marcado como Dominado.')

# Question activity contributes to consistency without inventing study time.
once("      const recent=[...state.studyLog].filter(l=>Number(l.hours)>0).slice(-4).reverse();", "      const activity=window.ExatasActivity.summarize({studyLog:state.studyLog,questions:state.questions,today:data.hoje});\n      const recent=activity.recent.map(entry=>({...entry,materia:entry.subject,date:entry.day}));")
once('<strong>${lxDuration(l.hours)}</strong></div>', '<strong>${renderActivityAmount(l)}</strong></div>')
once('<h3>Sua jornada começa aqui.</h3><p>Inicie uma sessão. Seu tempo e suas descobertas aparecerão neste espaço.</p><button class="lx-text-button" onclick="window.__openTimerForTopic(\'${next?.materia||\'Matemática\'}\',\'${next?.id||\'t_1\'}\')">Começar minha primeira sessão ${lxIcon(\'arrow\')}</button>', '<h3>Seu histórico de prática.</h3><p>Sessões registradas e questões respondidas aparecerão neste espaço.</p><button class="lx-text-button" onclick="window.__lxGo(\'Roteiro\')">Explorar minhas sugestões ${lxIcon(\'arrow\')}</button>')
once('<h3>Constância nas últimas 12 semanas</h3>','<h3>Tempo registrado nas últimas 12 semanas</h3>')
start_streak=s.index('      let streak = 0;')
end_streak=s.index('      let horasUltimos7Dias',start_streak)
s=s[:start_streak]+"      const streak=window.ExatasActivity.summarize({studyLog:state.studyLog,questions:state.questions,today:hoje}).streak;\n\n"+s[end_streak:]

# Sensitivity plots show computed samples without implying continuity through a singularity.
once("const curves=(data.series||[]).map((s,i)=>{let d='',pen=false;", "const curves=(data.series||[]).map((s,i)=>{if(s.scatter)return (s.points||[]).filter(p=>Array.isArray(p)&&p.every(Number.isFinite)).map(p=>`<circle cx=\"${xx(p[0])}\" cy=\"${yy(p[1])}\" r=\"2.8\" fill=\"${colors[i%colors.length]}\"/>`).join('');let d='',pen=false;")
once("${esc(s.name)}</span>`).join('')}</div>`;\n  }\n  function exportText()", "${esc(s.name)}</span>`).join('')}</div>${data.caption?`<p class=\"v-status\">${esc(data.caption)}</p>`:''}`;\n  }\n  function exportText()")

# Adapt the supplied visual reference to the study workspace, without its advertising.
hero_start=s.index('<section class="lx-hero"><div class="lx-hero-image">')
hero_end=s.index('</section>',hero_start)+len('</section>')
s=s[:hero_start]+'${renderReferenceHero(data)}'+s[hero_end:]
once('Quatro portas. Infinitas descobertas.','Qual assunto vamos explorar?')
once('ESCOLHA UMA NOVA PERSPECTIVA','EXPLORE POR DISCIPLINA')
once('Rastros de aprendizado.','Seu histórico de estudo.')

# Standalone theory and a grounded tutor complement all scientific experiments.
once("  function mount(root,topic,bridge,nav) {\n    stop();", "  function mount(root,topic,bridge,nav) {\n    window.ExatasTheoryUI.detach();\n    window.ExatasTutorUI.detach();\n    stop();")
once('function stop(){window.Labs30?.stop();', 'function stop(){window.ExatasTheoryUI?.detach();window.ExatasTutorUI?.detach();window.Labs30?.stop();')
once('        const previousState = state, previousWhatIf = {...whatIf};', '        window.ExatasTheoryUI.detach();\n        window.ExatasTutorUI.detach();\n        const previousState = state, previousWhatIf = {...whatIf}, previousSaved = localStorage.getItem(STORAGE_KEY);')
once("              state = { config: cloneDeep(DEFAULT_CONFIG), topics: buildInitialTopics(), studyLog: [], simulados: [], labs: {version:2,records:{}} };", "              window.ExatasTheoryUI.detach();\n              window.ExatasTutorUI.detach();\n              state = { config: cloneDeep(DEFAULT_CONFIG), topics: buildInitialTopics(), studyLog: [], simulados: [], labs: {version:2,records:{}} };")
once('<div class="v-tabs" role="tablist" aria-label="Etapas de estudo">', '<div class="v-tabs" role="tablist" aria-label="Etapas de estudo"><button id="vTab_theory" class="v-tab" type="button" role="tab" aria-controls="vPanel_theory" aria-selected="false" tabindex="-1" data-vtab="theory">Teoria</button>')
once('<b id="vPracticeCount">0/3</b></button></div>', '<b id="vPracticeCount">0/3</b></button><button id="vTab_tutor" class="v-tab" type="button" role="tab" aria-controls="vPanel_tutor" aria-selected="false" tabindex="-1" data-vtab="tutor">Tutor IA</button></div>')
once('<span>01</span> Experimente','Experimente')
once('<span>02</span> Entenda','Sobre o modelo')
once('<span>03</span> Exemplo resolvido','Exemplo resolvido')
once('<span>04</span> Pratique','Pratique')
once('      <section id="vPanel_lesson"', '      <section id="vPanel_theory" class="v-panel" role="tabpanel" aria-labelledby="vTab_theory" data-vpanel="theory" hidden>${window.ExatasTheoryUI.markup(topic.id)}</section>\n      <section id="vPanel_tutor" class="v-panel" role="tabpanel" aria-labelledby="vTab_tutor" data-vpanel="tutor" hidden>${window.ExatasTutorUI.markup(topic.id)}</section>\n      <section id="vPanel_lesson"')
once("const keys=['experiment','lesson','worked','practice'],i=keys.indexOf(b.dataset.vtab);", "const keys=['theory','experiment','lesson','worked','practice','tutor'],i=keys.indexOf(b.dataset.vtab);")
once("const n=e.key==='Home'?0:e.key==='End'?3:(i+(e.key==='ArrowRight'?1:3))%4;", "const n=e.key==='Home'?0:e.key==='End'?keys.length-1:(i+(e.key==='ArrowRight'?1:keys.length-1))%keys.length;")
once("if(!['experiment','lesson','worked','practice'].includes(tab))return;", "if(!['theory','experiment','lesson','worked','practice','tutor'].includes(tab))return;")
once("    stop();session.tab=tab;", "    stop();session.tab=tab;\n    const investigation=session.root.querySelector('.v-investigation');if(investigation)investigation.hidden=tab!=='experiment';")
once('    bindScene();syncControls();update();syncPractice();syncMissions();', "    window.ExatasTheoryUI.mount($('theoryRoot'),topic.id,bridge);\n    window.ExatasTutorUI.mount($('tutorRoot'),topic.id);\n    bindScene();syncControls();update();syncPractice();syncMissions();")
once('return Object.freeze({has,mount,stop,flush,normalizeRecord,exportText,', 'return Object.freeze({has,mount,stop,flush,normalizeRecord,exportText,changeTab,')
once("          notes: typeof r.notes === 'string' ? r.notes.slice(0, 12000) : '',", "          notes: typeof r.notes === 'string' ? r.notes.slice(0, 12000) : '',\n          ...(r.theory ? {theory:window.ExatasTheory.normalizeRecord(r.theory,id)} : {}),")
once("    // EXATAS + LABS — visual language and integrated study workspace.", "    window.__openTheory=(id,section)=>{if(!window.ExatasTheory.get(id))return;window.__openLab(id);window.Labs30.changeTab('theory');if(section)window.ExatasTheoryUI.jump(section);};\n    window.__openTutor=id=>{if(!window.ExatasTheory.get(id))return;window.__openLab(id);window.Labs30.changeTab('tutor');};\n\n    // EXATAS + LABS — visual language and integrated study workspace.")
once('<button type="button" data-open="${t.id}" class="lab-card-link"', '<button type="button" data-theory-open="${t.id}" class="lab-card-link" aria-label="Estudar teoria: ${esc(t.topico)}">Teoria</button><button type="button" data-open="${t.id}" class="lab-card-link"')
once("root.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>open(b.dataset.open));", "root.querySelectorAll('[data-theory-open]').forEach(b=>b.onclick=()=>window.__openTheory(b.dataset.theoryOpen));root.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>open(b.dataset.open));")
once('321 laboratórios conectados à prática','321 assuntos: teoria, laboratório e prática')
once('Matemática, Física, Química e Biologia: investigação, explicação, exemplo resolvido e questões no mesmo lugar.','Aulas teóricas, conceitos, exemplos comentados, consulta ao material e experimentos nas quatro disciplinas.')

# In-place updates must not blink. renderApp() rebuilds the view, and on every call
# it replayed the entrance animation (opacity 0 -> 1), closed every open <details>
# (the Painel's "ajustar meu ritmo" panel holds the weekly-hours picker) and so
# made the page shorter and jump. Pressing +/- on the weekly hours, editing a
# preference or picking a start week made the page vanish and come back.
# When the same view is redrawn it now keeps open panels and the scroll position
# and does not animate; the animation still plays when the view changes. The +/-
# buttons also keep keyboard focus.
once("      const main = document.getElementById('appMain');\n      main.classList.remove('app-enter');",
     "      const main = document.getElementById('appMain');\n      // Mesma tela redesenhada: guarda painéis abertos e rolagem para restaurar depois.\n      const sameView = main.dataset.view === activeTab && activeTab !== 'Labs';\n      const openPanels = sameView ? [...main.querySelectorAll('details')].map(d => d.open) : null;\n      const keepY = sameView ? window.scrollY : null;\n      main.classList.remove('app-enter');")
once("      // Reinicia a animação de entrada após atualizar o conteúdo.\n      void main.offsetWidth;\n      main.classList.add('app-enter');",
     "      // Anima só ao trocar de tela; atualizar a mesma tela (horas, preferências) não pisca.\n      if (!sameView) { void main.offsetWidth; main.classList.add('app-enter'); }\n      main.dataset.view = activeTab;\n      if (openPanels) main.querySelectorAll('details').forEach((d, i) => { if (openPanels[i]) d.open = true; });")
once("    }\n\n    // =========================================================================\n    // 10. CRONÔMETRO / POMODORO FLUTUANTE + BUSCA GLOBAL",
     "      if (keepY !== null) window.scrollTo(0, keepY);\n    }\n\n    // =========================================================================\n    // 10. CRONÔMETRO / POMODORO FLUTUANTE + BUSCA GLOBAL")
once("        tgt.horasSemana = Math.min(100, Math.max(1, n || 1));\n        if (scope !== 'sim') saveState();\n        renderApp();",
     "        tgt.horasSemana = Math.min(100, Math.max(1, n || 1));\n        if (scope !== 'sim') saveState();\n        const at = [...document.querySelectorAll('[data-hours]')].indexOf(h), wasFocused = document.activeElement === h;\n        renderApp();\n        const again = document.querySelectorAll('[data-hours]')[at];\n        if (again && (wasFocused || e.detail === 0)) again.focus({preventScroll: true});")

# No import/export in the interface (the owner's decision, 08/12/2026): the "···"
# backup menu (export/import JSON, export CSV; its theme item repeats the header
# button), the Labs' "Exportar dados CSV", the question history CSV and the team
# tools (JSON template, bank export, JSON import) are no longer shown. The code
# stays in the page, unreachable, because the regression tests read the state
# through it. Texts that told the student to export a backup now say that the
# progress is saved automatically.
once('</head>', '<style id="sem-importacao-exportacao">\n.lx-backup-menu,#vExport,#qExportHistory,#qToolsToggle,#qEditor{display:none!important}\n</style>\n</head>')
once('<details class="lx-backup-menu">', '<details class="lx-backup-menu" hidden aria-hidden="true">')
once('<section class="lab-panel"><h2>Seu progresso e backup</h2>', '<section class="lab-panel"><h2>Seu progresso</h2>')
once('<div class="lab-backup-card"><p>Use <strong>Exportar JSON</strong> na barra da plataforma para guardar estudos, simulados, favoritos, conclusões e resultados dos Labs no mesmo backup. A opção de importar restaura os dados.</p></div><p style="margin-top:10px">O armazenamento é local ao navegador e à origem da página. Para transportar o progresso entre arquivos, dispositivos ou endereços, use o backup JSON.</p>',
     '<p style="margin-top:10px">Estudos, simulados, favoritos, conclusões e resultados dos Labs ficam salvos neste navegador automaticamente.</p>')
once('Seu progresso acompanha o backup da plataforma.', 'Seu progresso fica salvo automaticamente.')
once(' Recomendamos exportar um backup JSON antes.</p>', '</p>')
once('A sessão está em memória. Exporte um backup JSON antes de fechar esta página.', 'Não foi possível salvar o progresso neste navegador: ele pode se perder ao fechar esta página.')
once('Não foi possível salvar no navegador. Exporte seu backup.', 'Não foi possível salvar no navegador.')
once('Sem armazenamento disponível. Exporte seu backup para guardar a anotação.', 'Sem armazenamento disponível: a anotação não será guardada.')
once('Suas anotações ficam junto ao progresso deste Lab e entram no backup da plataforma.', 'Suas anotações ficam salvas junto ao progresso deste Lab.')
once('continuam no seu histórico e no backup. Eles', 'continuam no seu histórico. Eles')
once('O navegador não permitiu salvar. Exporte o JSON da plataforma para guardar esta sessão.', 'O navegador não permitiu salvar: esta sessão pode se perder ao fechar a página.')
once('O armazenamento local está indisponível. Exporte o JSON para guardar esta sessão.', 'O armazenamento local está indisponível: esta sessão pode se perder ao fechar a página.')

# New panel (prototype v2 approved by the owner, 08/12/2026): the Painel opens on
# Hoje / Semana / Trilha, the former overview stays below it in a closed panel,
# the tutor docks at the side on every page, and the new palette (dark by
# default) drives the --lx-* and --v-* variables of the whole platform.
once("      if (activeTab === 'Painel') main.innerHTML = renderPainel(data);", "      if (activeTab === 'Painel') main.innerHTML = renderNovoPainel(data);")
# Matérias: the prototype's module grid opens each subject page and filters its trail.
once('        <div class="lx-section-heading lx-trail-title">', '        ${renderNpModules(materia,data)}\n        <div class="lx-section-heading lx-trail-title">')
novo_css=(SRC/'novo_painel.css').read_text(encoding='utf-8')
tutor_home_css=(SRC/'tutor_home.css').read_text(encoding='utf-8')
dock_css=(chat_css+'\n'+'\n'.join(l for l in tutor_home_css.splitlines() if '#tutorChatRoot' in l)).replace('#tutorChatRoot','#npDockBody')
once('</head>','<style id="novo-painel-design">\n'+dock_css+'\n'+novo_css+'\n</style>\n</head>')
# Estudo+ decora depois que Labs e Questões montam (as montagens vêm depois de bindTabEvents).
once("      if (activeTab === 'Questões') window.ExatasQuestionUI.mount(document.getElementById('questionsRoot'), questionsBridge);","      if (activeTab === 'Questões') window.ExatasQuestionUI.mount(document.getElementById('questionsRoot'), questionsBridge);\n      bindEstudoPlus();")
once('</head>','<style id="estudo-plus-design">\n'+(SRC/'estudo_plus.css').read_text(encoding='utf-8')+'\n</style>\n</head>')
# Fundação visual (Fase 2): tema claro como padrão, <h1> em Preferências e tema_exatas.css por último.
once("    savedTheme ||= 'dark';", "    savedTheme ||= 'light';")
once('        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">\n          <!-- Parâmetros Gerais -->', '        <header class="ex-page-head"><div><h1>Preferências</h1><p>Ajuste sua carga horária, pesos por disciplina e metas de revisão.</p></div></header>\n        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">\n          <!-- Parâmetros Gerais -->')
once('</head>','<style id="tema-exatas-design">\n'+(SRC/'tema_exatas.css').read_text(encoding='utf-8')+'\n</style>\n</head>')

content=json.loads((ROOT/'review/content_build.json').read_text())
assert content['draft']==DRAFT
assert len(re.findall(r'<script\b',s))==5
out=ROOT/('Exatas_Labs_Questoes_Rascunho.html' if DRAFT else 'Exatas_Labs_Questoes_Integradas.html')
out.write_text(newline='\n',data=s,encoding='utf-8')
report={'source':source.name,'source_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'output':out.name,'sha256':hashlib.sha256(out.read_bytes()).hexdigest(),'bytes':out.stat().st_size,**content}
theory=json.loads((ROOT/'review/theory_content_validation.json').read_text())
report['theory']={key:theory[key] for key in ['topics','sections','chunks','corpusHash']}
(ROOT/'review/build_manifest.json').write_text(newline='\n',data=json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))

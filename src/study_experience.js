    // Adaptive recommendations are views of evidence, never automatic enrolment.
    function studyRoutePreferences() {
      return window.ExatasStudyRoute.normalizePreferences(state.studyRoute?.preferences);
    }
    function studyRouteModel(data) {
      return window.ExatasStudyRoute.build({
        topics:data.computedTopics, questionRecords:state.questions.records,
        questionBank:window.ExatasQuestionCore.bank(state.questions),
        config:state.config, today:getTodayStr(), preferences:studyRoutePreferences()
      });
    }
    function routeOptions(values, selected, emptyLabel) {
      return `<option value="" ${!selected?'selected':''}>${emptyLabel}</option>`+
        values.map(value=>`<option value="${escapeHtml(value)}" ${selected===value?'selected':''}>${escapeHtml(value)}</option>`).join('');
    }
    function renderRoteiro(data) {
      const route=studyRouteModel(data),prefs=route.preferences,summary=route.summary;
      const filtered=!!(prefs.subject||prefs.goal);
      const cards=route.items.map((item,index)=>{
        const art=LX_SCIENCE[item.subject],topicId=item.topicId;
        const question=item.questionId&&window.ExatasQuestionCore.get(state.questions,item.questionId);
        const primary=question?'question':item.action==='questions'?'questions':'lab';
        const primaryLabel=question?'Revisar questão':item.action==='questions'?'Praticar assunto':'Explorar no Lab';
        const secondary=question||item.action==='questions'?'lab':'questions';
        const secondaryLabel=question||item.action==='questions'?'Explorar no Lab':'Resolver questões';
        return `<article class="sr-card" data-route-topic="${topicId}" data-route-kind="${escapeHtml(item.kind)}" style="--sr-subject:${art?.color||'var(--lx-accent)'}">
          <div class="sr-card-top"><span class="sr-rank">${String(index+1).padStart(2,'0')}</span><span class="sr-subject">${escapeHtml(item.subject)}</span><span class="sr-kind">${escapeHtml(item.label)}</span></div>
          <h2>${escapeHtml(item.title)}</h2><p class="sr-topic-meta">${escapeHtml(item.module)} · ${escapeHtml(item.level)}</p>
          <div class="sr-reason"><span>${lxIcon('route')}</span><p><strong>Por que aparece aqui</strong>${escapeHtml(item.reason)}</p></div>
          <div class="sr-card-actions"><button type="button" class="lx-button lx-primary" data-route-open="${primary}" data-route-id="${question?question.id:topicId}">${primaryLabel} ${lxIcon('arrow')}</button><button type="button" class="lx-button lx-secondary" data-route-open="${secondary}" data-route-id="${topicId}">${secondaryLabel}</button><button type="button" class="sr-text-button" data-route-open="topic" data-route-id="${topicId}">Ver na trilha</button></div>
        </article>`;
      }).join('');
      return `<div class="sr-page" aria-labelledby="srHeading">
        <header class="sr-heading"><div><p class="lx-eyebrow">ROTEIRO DE ESTUDOS</p><h1 id="srHeading" tabindex="-1">O que estudar agora.</h1><p>Sugestões que acompanham suas respostas e sessões. Escolha um próximo passo e continue aprendendo dentro da plataforma.</p></div><span class="sr-live">${lxIcon('layers')} Atualizado pelo seu progresso</span></header>
        <section class="sr-basis" aria-label="Base das sugestões"><span class="sr-basis-icon">${lxIcon(route.basis.kind==='initial'?'route':'target')}</span><div><h2>${escapeHtml(route.basis.title)}</h2><p>${escapeHtml(route.basis.text)}</p></div></section>
        <div class="sr-overview" aria-label="Atividade usada no roteiro"><div><b>${summary.historyTopics||0}</b><span>assuntos com atividade</span></div><div><b>${summary.dueTopics||0}</b><span>assuntos para revisar</span></div><div><b>${route.items.length}</b><span>sugestões nesta lista</span></div></div>
        <section class="sr-controls" aria-label="Personalizar as sugestões"><label for="srSubject">Disciplina<select id="srSubject">${routeOptions(SUBJECTS.map(s=>s.id),prefs.subject,'Todas as disciplinas')}</select></label><label for="srGoal">Recorte do roteiro<select id="srGoal">${routeOptions(window.ExatasStudyRoute.goals,prefs.goal,'Todos os conteúdos')}</select></label><button type="button" class="sr-text-button" id="srClear" ${filtered?'':'disabled'}>Limpar seleção</button></section>
        <p class="sr-list-note">${filtered?'Você está vendo as sugestões dentro do recorte escolhido.':'Sem recorte selecionado: as sugestões percorrem as quatro disciplinas.'} A ordem indica uma recomendação; abrir esta página não marca assuntos como iniciados.</p>
        <div class="sr-grid" id="srRecommendations">${cards||`<section class="sr-empty"><h2>Nenhuma sugestão neste recorte.</h2><p>Você pode ampliar a seleção ou escolher uma atividade no banco de questões.</p><button type="button" class="lx-button lx-primary" data-study-questions="">Explorar questões ${lxIcon('arrow')}</button></section>`}</div>
        <details class="sr-method"><summary>Como o roteiro escolhe as sugestões ${lxIcon('chevron')}</summary><div><p>As prioridades consideram revisões pendentes, respostas que precisam de reforço e assuntos com atividade real. Dentro de cada disciplina, a base vem antes de novos tópicos avançados.</p><p>A lista intercala as disciplinas disponíveis. Sem histórico, ela sugere pontos de partida e passa a se ajustar conforme você estuda. Status, horas e domínio só mudam pelos registros e ações correspondentes.</p><p>O recorte escolhido aqui filtra esta lista. Você continua com acesso ao catálogo completo e pode mudar de direção a qualquer momento.</p></div></details>
      </div>`;
    }
    window.__studyRouteSet=(key,value)=>{
      if(!['subject','goal'].includes(key))return;
      state.studyRoute={version:1,preferences:window.ExatasStudyRoute.normalizePreferences({...studyRoutePreferences(),[key]:value})};
      saveState();renderApp();document.getElementById(key==='subject'?'srSubject':'srGoal')?.focus({preventScroll:true});
    };
    window.__studyRouteClear=()=>{
      state.studyRoute={version:1,preferences:window.ExatasStudyRoute.normalizePreferences({})};
      saveState();renderApp();document.getElementById('srSubject')?.focus({preventScroll:true});
    };
    function bindStudyExperienceEvents() {
      document.getElementById('srSubject')?.addEventListener('change',event=>window.__studyRouteSet('subject',event.target.value));
      document.getElementById('srGoal')?.addEventListener('change',event=>window.__studyRouteSet('goal',event.target.value));
      document.getElementById('srClear')?.addEventListener('click',()=>window.__studyRouteClear());
      document.querySelectorAll('[data-route-open]').forEach(button=>button.addEventListener('click',()=>{
        const kind=button.dataset.routeOpen,id=button.dataset.routeId;
        if(kind==='question')window.__openQuestion(id);
        else if(kind==='questions')window.__openQuestions(id);
        else if(kind==='lab')window.__openLab(id);
        else if(kind==='topic')window.__jumpToTopic(id);
      }));
      document.querySelectorAll('[data-study-questions]').forEach(button=>button.addEventListener('click',()=>button.dataset.studyQuestions?window.__practiceSubject(button.dataset.studyQuestions):window.__openQuestions()));
      document.querySelectorAll('[data-study-tab]').forEach(button=>button.addEventListener('click',()=>window.__goTab(button.dataset.studyTab)));
    }

    function legacySimulationResult(record) {
      const rows=SUBJECTS.map((subject,index)=>{
        const key=['mat','fis','qui','bio'][index],t=Number(record[key+'T']),a=Number(record[key+'A']);
        const valid=Number.isFinite(t)&&Number.isFinite(a)&&t>=0&&a>=0&&a<=t;
        return {subject:subject.id,total:valid?t:0,correct:valid?a:0,valid};
      });
      const total=rows.reduce((sum,r)=>sum+r.total,0),correct=rows.reduce((sum,r)=>sum+r.correct,0);
      return {rows,total,correct,pct:total>0?Math.round(correct/total*100):null};
    }
    function renderSimulados() {
      const legacy=Array.isArray(state.simulados)?state.simulados.filter(s=>s&&typeof s==='object'):[];
      const history=legacy.length?`<details class="sx-legacy"><summary><span>Seus registros anteriores <b>${legacy.length}</b></span>${lxIcon('chevron')}</summary><p>Os registros salvos na versão anterior continuam no seu histórico e no backup. Eles não são provas publicadas nesta plataforma.</p><div class="sx-history">${[...legacy].reverse().map(record=>{const result=legacySimulationResult(record);return `<article><div><h3>${escapeHtml(String(record.nome||'Registro anterior'))}</h3><p>${result.total>0?`${result.correct} acertos em ${result.total} questões`:'Sem resultados válidos registrados'}</p><div class="sx-history-subjects">${result.rows.filter(r=>r.total>0).map(r=>`<span>${escapeHtml(r.subject)} ${r.correct}/${r.total}</span>`).join('')}</div></div><strong>${result.pct===null?'—':result.pct+'%'}</strong></article>`;}).join('')}</div></details>`:'';
      return `<div class="sx-page" aria-labelledby="sxHeading"><header class="sr-heading"><div><p class="lx-eyebrow">SIMULADOS</p><h1 id="sxHeading" tabindex="-1">Sua prática, no mesmo lugar.</h1><p>Este será o espaço para resolver os simulados da plataforma e acompanhar seus resultados.</p></div></header>
        <section class="sx-empty"><div class="sx-symbol">${lxIcon('chart')}</div><span class="sx-status">Nenhum simulado publicado</span><h2>Os simulados internos ainda não estão disponíveis.</h2><p>Quando forem publicados, você poderá escolher uma prova e resolvê-la aqui. Enquanto isso, o banco de questões já permite praticar com correção e resolução comentada.</p><div class="sx-actions"><button type="button" id="sxPractice" class="lx-button lx-primary" data-study-questions="">Praticar em Questões ${lxIcon('arrow')}</button><button type="button" class="lx-button lx-secondary" data-study-tab="Roteiro">Ver meu roteiro</button></div></section>
        <section class="sx-available" aria-label="Prática disponível agora"><div><p class="lx-eyebrow">JÁ DISPONÍVEL</p><h2>Escolha um assunto e monte um treino.</h2><p>Filtre as questões, selecione a quantidade e retome quando precisar. Os treinos têm feedback durante a prática.</p></div><div class="sx-subjects">${SUBJECTS.map(subject=>`<button type="button" data-study-questions="${subject.id}" style="--sr-subject:${LX_SCIENCE[subject.id].color}">${lxIcon(LX_SCIENCE[subject.id].slug)}<span>${subject.label}</span>${lxIcon('arrow')}</button>`).join('')}</div></section>${history}</div>`;
    }
    window.__practiceSubject=subject=>{
      if(!SUBJECTS.some(s=>s.id===subject))return;
      window.__openQuestions();
      document.querySelectorAll('[data-qsubject]').forEach(button=>{if(button.dataset.qsubject===subject)button.click();});
    };

    function renderTheoryPracticeBalance(data) {
      const theory=Math.max(0,Number(data.analytics.logTeoria)||0),practice=Math.max(0,Number(data.analytics.logQuestoes)||0),total=theory+practice;
      const theoryPct=total>0?theory/total*100:0,practicePct=total>0?practice/total*100:0;
      return `<div class="sr-balance"><div><span>Teoria <b>${fmtNum(theory,1)}h</b></span><span>Questões <b>${fmtNum(practice,1)}h</b></span></div><div class="sr-balance-bar" role="img" aria-label="${total>0?`${fmtNum(theoryPct,0)}% do tempo registrado em teoria e ${fmtNum(practicePct,0)}% em questões`:'Nenhum tempo registrado ainda'}"><i style="width:${theoryPct}%"></i><i style="width:${practicePct}%"></i></div><p>${total>0?'Distribuição dos tempos registrados.':'Seus tempos aparecem aqui quando você registra uma sessão.'} O roteiro usa suas respostas e revisões para sugerir o próximo passo.</p><button type="button" class="sr-text-button" data-study-tab="Roteiro">Ver sugestões do roteiro ${lxIcon('arrow')}</button></div>`;
    }
    function renderActivityAmount(entry) {
      const hours=Math.max(0,Number(entry.hours)||0),questions=Math.max(0,Number(entry.questions)||0);
      return [hours>0?lxDuration(hours):'',questions>0?questions+' '+(questions===1?'questão':'questões'):''].filter(Boolean).join(' · ');
    }

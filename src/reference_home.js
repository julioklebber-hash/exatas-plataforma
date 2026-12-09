    // The home page presents actual learning data and reuses the existing routes.
    function renderReferenceHero(data) {
      const questions=window.ExatasQuestionCore.stats(state.questions,getTodayStr());
      const route=studyRouteModel(data),item=route.items[0];
      const question=item?.questionId&&window.ExatasQuestionCore.get(state.questions,item.questionId);
      const action=question?'question':item?.action==='questions'?'questions':'lab';
      const actionId=question?question.id:item?.topicId;
      const actionLabel=question?'Revisar esta questão':action==='questions'?'Praticar este assunto':'Experimentar no Lab';
      const hasActivity=questions.answered>0||route.summary.historyTopics>0;
      return `<section class="ref-hero" aria-labelledby="refHeroTitle">
        <div class="ref-hero-copy">
          <p class="lx-eyebrow">EXATAS + LABS · SEU ESPAÇO DE ESTUDO</p>
          <h2 id="refHeroTitle">Entenda na teoria.<br><em>Descubra na prática.</em></h2>
          <p>Conecte cada conceito a uma experiência. Explore os laboratórios, resolva questões e encontre seu próximo passo no mesmo lugar.</p>
          <div class="ref-hero-actions">
            <button type="button" class="lx-button lx-primary" data-study-tab="Roteiro">${hasActivity?'Continuar estudando':'Encontrar meu primeiro passo'} ${lxIcon('arrow')}</button>
            <button type="button" class="lx-button lx-secondary" data-study-tab="Labs">${lxIcon('labs')} Abrir Labs</button>
          </div>
          <div class="ref-learning-path" aria-label="Caminho de aprendizagem">
            <span>${lxIcon('layers')} Entenda o conceito</span>
            <span>${lxIcon('labs')} Teste uma ideia</span>
            <span>${lxIcon('check')} Pratique com resolução</span>
          </div>
        </div>
        <aside class="ref-study-card" aria-label="Resumo e próxima atividade">
          <div class="ref-card-title"><span class="ref-card-symbol">${lxIcon('route')}</span><div><p>SEU PRÓXIMO PASSO</p><strong>${hasActivity?'Continue de onde faz sentido':'Um ponto de partida para você'}</strong></div></div>
          ${item?`<div class="ref-recommendation" data-ref-topic="${escapeHtml(item.topicId)}"><div class="ref-topic-tags"><span>${escapeHtml(item.subject)}</span><span>${escapeHtml(item.label)}</span></div><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.reason)}</p><button type="button" class="lx-button lx-primary" data-route-open="${action}" data-route-id="${escapeHtml(actionId)}">${actionLabel} ${lxIcon('arrow')}</button></div>`:`<div class="ref-recommendation"><h3>Escolha o que quer explorar.</h3><p>Abra o roteiro para encontrar uma atividade dentro das suas preferências.</p><button type="button" class="lx-button lx-primary" data-study-tab="Roteiro">Abrir meu roteiro ${lxIcon('arrow')}</button></div>`}
          <div class="ref-practice-summary"><div><b>${questions.answered.toLocaleString('pt-BR')}</b><span>questões respondidas</span></div><div><b>${questions.due.toLocaleString('pt-BR')}</b><span>revisões para hoje</span></div><button type="button" data-study-questions="" aria-label="Abrir banco de questões">${lxIcon('arrow')}</button></div>
          <p class="ref-card-note">Sugestões a partir do seu progresso. Você escolhe como continuar.</p>
        </aside>
      </section>`;
    }

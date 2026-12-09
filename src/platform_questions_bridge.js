    // Questions share the platform's state and canonical topic IDs.
    function initializeQuestionState() {
      state.questions=window.ExatasQuestionCore.normalizeState(state.questions);
      if(!state.labAttempts||typeof state.labAttempts!=='object'||Array.isArray(state.labAttempts))state.labAttempts={};
      window.ExatasQuestionCore.migrateLabs(state.questions,state.labAttempts,window.LAB_QUESTION_IDS);
    }
    function applyQuestionAttempt(questionId,answer,options={}) {
      const core=window.ExatasQuestionCore,q=core.get(state.questions,questionId),topic=q&&getTopicById(q.topicId);
      if(!topic)return {valid:false,message:'O assunto desta questão não foi encontrado no plano.'};
      const result=core.recordAttempt(state.questions,questionId,answer,{...options,day:getTodayStr()});
      if(!result.valid||result.duplicate)return result;
      if(result.credit){
        topic.exercicios=(Number(topic.exercicios)||0)+1;
        topic.acertos=(Number(topic.acertos)||0)+(result.correct?1:0);
        if(topic.status==='Não iniciado')topic.status='Estudando';
        state.studyLog.push({id:'question_bank_'+questionId,date:getTodayStr(),topicId:topic.id,materia:topic.materia,hours:0,type:'Questões',exercicios:1,acertos:result.correct?1:0,source:options.origin==='lab'?'lab':'questoes',questionId,recordedAt:result.record.lastAt});
        const minimum=Math.max(1,Number(state.config.minExercicios)||10);
        if(Number(topic.exercicios)>=minimum&&Number(topic.acertos)/Number(topic.exercicios)<Number(state.config.limiteBaixo))topic.status='Revisar';
      }
      const ids=window.LAB_QUESTION_IDS[topic.id]||[],index=ids.indexOf(questionId);
      if(index>=0&&q.kind==='choice'&&Number.isInteger(answer)){
        const record=state.labs.records[topic.id]||(state.labs.records[topic.id]={favorite:false,explored:false,completed:false,notes:''});
        record.visual30=window.Labs30.normalizeRecord(topic.id,record.visual30);
        if(record.visual30){record.visual30.answers[index]=answer;if(record.explored&&ids.every((id,i)=>record.visual30.answers[i]===core.get(state.questions,id)?.answer)){record.completed=true;record.completedAt||=new Date().toISOString();}}
        const oldKey=index===0&&!window.ORIGINAL_VISUAL_IDS.includes(topic.id)?'challenge':'visual_'+index,key=topic.id+':'+oldKey;
        if(!Object.hasOwn(state.labAttempts,key))state.labAttempts[key]={topicId:topic.id,questionId:oldKey,correct:result.correct,at:result.record.lastAt};
      }
      if(!Array.isArray(topic.erros))topic.erros=[];
      const existing=topic.erros.find(e=>e.questionId===questionId&&e.source==='questoes');
      if(!result.correct&&!existing)topic.erros.push({id:'qerror_'+questionId,questionId,source:'questoes',data:getTodayStr(),tag:'Questões',desc:q.stem.slice(0,500),resolvedAt:''});
      else if(existing){existing.resolvedAt=result.correct?getTodayStr():'';existing.tag=result.correct?'Questões · revisada':'Questões';}
      saveState();return result;
    }
    const questionsBridge={
      getState:()=>state.questions,
      save:()=>saveState(),today:getTodayStr,storageOK:()=>labsStorageOK,
      icon:lxIcon,toast:message=>showToast(message),
      attempt:applyQuestionAttempt,
      openLab:id=>window.__openLab(id),openTopic:id=>window.__jumpToTopic(id)
    };
    window.__openQuestions=id=>{
      window.ExatasLabs.stop();window.ExatasQuestionUI.prepareTopic(id||'');activeTab='Questões';renderApp();
      document.querySelector('#questionsRoot h1')?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
    };
    window.__openQuestion=id=>{
      if(!window.ExatasQuestionCore.get(state.questions,id))return;
      window.ExatasLabs.stop();window.ExatasQuestionUI.prepareQuestion(id);activeTab='Questões';renderApp();
      document.querySelector('#questionsRoot h1')?.focus({preventScroll:true});
    };
    function renderQuestionsHome(){
      const q=window.ExatasQuestionCore.stats(state.questions,getTodayStr());
      return `<section class="q-home-entry"><div><p class="lx-eyebrow">APRENDER TAMBÉM É PRATICAR</p><h2>Transforme uma ideia em resposta.</h2><p>${q.total.toLocaleString('pt-BR')} questões comentadas · ${q.answered} respondidas · ${q.due} revisões para hoje. Uma mesma trilha conecta os exercícios aos laboratórios.</p></div><div><button class="q-button q-primary" onclick="window.__openQuestions()">Resolver questões ${lxIcon('arrow')}</button><button class="q-button q-secondary" onclick="window.__goTab('Labs')">Explorar os Labs</button></div></section>`;
    }
    initializeQuestionState();
    document.addEventListener('labs:attempt',e=>{
      const d=e.detail||{},ids=window.LAB_QUESTION_IDS[d.topicId];if(!ids)return;
      const index=d.questionId==='challenge'?0:/^visual_[0-2]$/.test(d.questionId||'')?Number(d.questionId.slice(-1)):-1;
      if(index<0||!ids[index])return;
      const q=window.ExatasQuestionCore.get(state.questions,ids[index]);if(!q)return;
      const choice=Number.isInteger(d.choice)?d.choice:(d.correct?q.answer:q.options.findIndex((_,i)=>i!==q.answer));
      applyQuestionAttempt(q.id,choice,{origin:'lab'});
    });

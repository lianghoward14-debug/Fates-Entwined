// The title button, command and direct link all open First Match.
(()=>{
  'use strict';
  const source=document.currentScript.src;
  let loading=false;
  window.openTutorialCourse=async function(){
    if(loading||document.getElementById('first-match-course'))return;
    if(document.getElementById('s-game')?.classList.contains('active')){
      window.toast?.('Finish your match before starting practice.');
      return;
    }
    loading=true;
    try{
      const lesson=await import(new URL('./11-tutorial-practice.mjs?v=first-match-8',source).href);
      if(!document.getElementById('s-game')?.classList.contains('active'))lesson.openPractice(CARDS);
    }catch(error){
      console.error('Practice could not start',error);
      window.toast?.('Practice could not load. Please try again.');
    }finally{loading=false;}
  };
  if(/^\/tutorial\/?$/.test(location.pathname)){
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',window.openTutorialCourse,{once:true});
    else window.openTutorialCourse();
  }
})();

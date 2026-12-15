const theme = document.querySelector('#theme');
const moon = theme.innerHTML;
const sun = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M11 0h2v4h-2zm0 20h2v4h-2zM0 11h4v2H0zm20 0h4v2h-4zM3 3h3v3H3zm15 0h3v3h-3zM3 18h3v3H3zm15 0h3v3h-3zM9 6h6v2h2v2h1v5h-2v2h-2v1H9v-2H7v-2H6V9h2V8h1z"/></svg>';
function setNight(on){
  document.body.classList.toggle('night',on);
  theme.setAttribute('aria-pressed',String(on));
  theme.title=on?'Switch to day':'Switch to night';
  theme.innerHTML=on?sun:moon;
}
try {setNight(localStorage.getItem('night')==='true')} catch {}
theme.onclick=()=>{
  const on=!document.body.classList.contains('night');
  setNight(on);
  try {localStorage.setItem('night',String(on))} catch {}
};

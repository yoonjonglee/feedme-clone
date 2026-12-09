/**
 * 첫 페인트 전에 `<html>`에 `dark` class를 맞추는 인라인 스크립트.
 * 저장된 선택이 있으면 그 값을, 없으면 OS 설정을 따른다.
 * React가 하이드레이트하기 전에 실행되므로 잘못된 테마가 번쩍이지 않는다.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

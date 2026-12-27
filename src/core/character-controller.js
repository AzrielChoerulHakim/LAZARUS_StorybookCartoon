export const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
// The same physical size persists; only restrained displacement follows progress.
export function pose(progress, isStatic=false) {
  const p=clamp(progress,0,1);
  if(isStatic)return {image:0,x:0,y:0,rotation:0};
  const offset=p-.5;
  return {image:offset*30,x:offset*48,y:Math.sin(p*Math.PI)*-8,rotation:offset*8};
}
export function chooseChapter(chapters,line,height,atEnd=false) {
  if(!chapters.length)return '';
  if(atEnd)return chapters.at(-1).id;
  return chapters.find(c=>c.top<=line&&c.bottom>line)?.id ??
    chapters.find(c=>c.top>=0&&c.top<height)?.id ?? chapters[0].id;
}

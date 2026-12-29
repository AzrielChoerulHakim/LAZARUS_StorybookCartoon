export const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
export function pose(progress, isStatic=false) {
  return {image:isStatic ? 0 : (clamp(progress,0,1)-.5)*30};
}
export function chooseChapter(chapters,line,height,atEnd=false) {
  if(!chapters.length)return '';
  if(atEnd)return chapters.at(-1).id;
  return chapters.find(c=>c.top<=line&&c.bottom>line)?.id ??
    chapters.find(c=>c.top>=0&&c.top<height)?.id ?? chapters[0].id;
}

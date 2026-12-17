import sys
sys.path.insert(0,'/home/claude/kitsrc')
from textpath import text_path, font, measure
NAVY,TEAL,RIVER,FOAM,WHITE='#0F3554','#1E9E99','#1E6FAE','#BFE6E2','#FFFFFF'
FN={500:'Outfit-500',700:'Outfit-700'}
def base(fn,size):
    f=font(fn);upm=f['head'].unitsPerEm;h=f['hhea']
    asc,desc=h.ascent/upm*size,-h.descent/upm*size
    return (size-(asc+desc))/2+asc   # baseline offset inside a line-height:1 box
def txt(x,top,s,size,w,color,track=0):
    d,wd=text_path(s,FN[w],size,x,top+base(FN[w],size),track)
    return f'<path d="{d}" fill="{color}"/>',wd
def primary(F,ross,wid,tag,rule=TEAL,pad=None):
    W=measure('WIDENOR','Outfit-700',F,0); ts=F*30/118; t='FOR MAYOR · MUNROE FALLS'
    tr=max(0.08,(W-F*0.05-measure(t,'Outfit-500',ts,0))/ts/(len(t)-1))
    p=pad or F*0.25; x0,y0=p,p
    out=[txt(x0+F*0.05,y0,'ROSS',F*34/118,500,ross,0.47)[0], txt(x0,y0+F*0.305,'WIDENOR',F,700,wid)[0],
         f'<rect x="{x0+F*0.05:.1f}" y="{y0+F*1.30:.1f}" width="{W-F*0.05:.1f}" height="{F*4/118:.1f}" rx="{F*2/118:.1f}" fill="{rule}"/>',
         txt(x0+F*0.05,y0+F*1.43,t,ts,500,tag,tr)[0]]
    return out, W+2*p, F*1.43+ts+2*p
def sign(F,ross,wid,mayor):
    W=measure('WIDENOR','Outfit-700',F,-0.006); fm=0.25*F; fmw=measure('FOR MAYOR','Outfit-500',fm,0.38)
    p=F*0.25
    out=[txt(p+F*0.06,p,'ROSS',0.274*F,500,ross,0.48)[0],txt(p,p+0.33*F,'WIDENOR',F,700,wid,-0.006)[0],
         txt(p+W-fmw,p+1.40*F,'FOR MAYOR',fm,500,mayor,0.38)[0]]
    return out,W+2*p,1.40*F+fm+2*p
def save(name,parts,w,h,bg=None):
    b=f'<rect width="100%" height="100%" fill="{bg}"/>' if bg else ''
    open(f'/home/claude/kitout/logos/svg/{name}.svg','w').write(
      f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" width="{w:.0f}" height="{h:.0f}"><title>Ross Widenor for Mayor</title>{b}{"".join(parts)}</svg>')
F=200
for name,args,bg in [('primary-color',(RIVER,NAVY,TEAL,TEAL),None),('primary-reverse',(FOAM,WHITE,FOAM,TEAL),None),
                     ('primary-reverse-on-navy',(FOAM,WHITE,FOAM,TEAL),NAVY),('primary-navy-1color',(NAVY,NAVY,NAVY,NAVY),None),
                     ('primary-white-1color',(WHITE,WHITE,WHITE,WHITE),None)]:
    p,w,h=primary(F,*args); save('logo-'+name,p,w,h,bg)
for name,args,bg in [('sign-lockup-white',(FOAM,WHITE,WHITE),None),('sign-lockup-on-teal',(FOAM,WHITE,WHITE),TEAL),('sign-lockup-navy-1color',(NAVY,NAVY,NAVY),None)]:
    p,w,h=sign(F,*args); save('logo-'+name,p,w,h,bg)

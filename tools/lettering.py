# Ridge Bold, drawn for the lookout. Rows of lit pixels encoded in hex.
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
patterns="""A 1c3663637f7f636363
B 7e7f63667e67637f7e
C 1e3f73606060733f1e
D 7c7e67636363677e7c
E 7f7f60607c60607f7f
F 7f7f60607c7c606060
G 1e3f73606f63733f1e
H 6363637f7f63636363
I 1f1f06060606061f1f
J 1f1f03030303633e1c
K 63676e7c787c6e6763
L 303030303030303f3f
M c3e7ffffdbc3c3c3c3
N 6373737b7f6f676763
O 1c3e77636363773e1c
P 7e7f63637f7e606060
Q 1c3e77636363773e1f03
R 7e7f63637f7e6e6763
S 3e7f63603e03637f3e
T 7f7f18181818181818
U 636363636363773e1c
V 636363636336361c08
W c3c3c3c3dbffffe766
X 6363361c1c1c366363
Y 636363361c18181818
Z 7f7f070e1c38707f7f
a 00001e3f031f333f1b
b 3030363f3333333f3e
c 00001e3f3330333f1e
d 03031b3f3333333f1f
e 00001e3f333f303f1e
f 070f0c1f1f0c0c0c0c
g 00001f3f33333f1f033f1e
h 3030363f3333333333
i 030300030303030303
j 0303000303030303030f06
k 303033363c383c3633
l 030303030303030303
m 000076ffffdbdbdbdb
n 0000363f3333333333
o 00001e3f3333333f1e
p 00003e3f3333333f3e3030
q 00001f3f3333333f1f0303
r 00001b1f1c18181818
s 00001f3f301e033f3e
t 0c0c1f1f0c0c0c0f07
u 000033333333333f1b
v 000033333333331e0c
w 0000dbdbdbdbffff66
x 000033331e0c1e3333
y 000033333333331f03033e1c
z 00003f3f060c183f3f
, 0000000000000003030102
' 03030302
. 000000000000000303
! 030303030303000303
? 1e3f33070e0c000c0c
- 000000001f1f
0 1e3f33333333333f1e
1 02060e060606060f0f
2 1e3f3303060c183f3f
3 3e3f030e0e03333f1e
4 333333333f3f030303
5 3f3f303e3f03333f1e
6 1e3f303e3f33333f1e
7 3f3f0306060c0c0c0c
8 1e3f33331e33333f1e
9 1e3f33333f1f033f1e"""
glyphs={}; widths={}; cmap={}
for ch,rows in [('.notdef','00'),(' ','00')]+[l.split() for l in patterns.splitlines()]:
    name='.notdef' if len(ch)>1 else 'uni%04X'%ord(ch)
    if len(ch)==1: cmap[ord(ch)]=name
    pixels=bytes.fromhex(rows)
    w=max(pixels).bit_length() or 3
    pen=TTGlyphPen(None)
    edges=set()
    for j,row in enumerate(pixels):
        for i in range(w):
            if row & 1<<(w-i-1):
                a=i*100;b=(8-j)*100
                loop=[(a,b),(a,b+100),(a+100,b+100),(a+100,b),(a,b)]
                for start,end in zip(loop,loop[1:]):
                    if (end,start) in edges: edges.remove((end,start))
                    else: edges.add((start,end))
    while edges:
        first,vertex=edges.pop()
        pen.moveTo(first)
        prev=first
        while vertex!=first:
            pen.lineTo(vertex)
            options=[y for x,y in edges if x==vertex]
            # At a diagonal contact keep the clockwise corner of the exterior.
            right=(vertex[0]+vertex[1]-prev[1],vertex[1]-vertex[0]+prev[0])
            end=right if right in options else options[0]
            edges.remove((vertex,end))
            prev,vertex=vertex,end
        pen.closePath()
    glyphs[name]=pen.glyph(); widths[name]=((w+1)*100,0)
fb=FontBuilder(1200,isTTF=True)
fb.setupGlyphOrder(list(glyphs));fb.setupCharacterMap(cmap);fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics(widths);fb.setupHorizontalHeader(ascent=950,descent=-350)
fb.setupNameTable(dict(familyName='Ridge',styleName='Bold',fullName='Ridge Bold',psName='Ridge-Bold'))
fb.setupOS2(sTypoAscender=950,sTypoDescender=-350,usWinAscent=950,usWinDescent=350);fb.setupPost()
fb.font.flavor='woff';fb.save('type/ridge.woff')
print(sum(widths[cmap[ord(c)]][0]/1200 for c in "Hi, I'm Aryan"))

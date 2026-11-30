import json,re
D=json.load(open('/tmp/guide/heroes.json'));O=D['out'];C=D['consts']
aw=open('/mnt/project-files/seumarena/arena-src/awaken.js').read()
dt=open('/mnt/project-files/seumarena/tools/devtool/index.html').read()
H0={h['id']:h for h in json.loads(re.search(r'const HERO0=(\[.*?\]);',dt).group(1))}
WR0=json.loads(re.search(r'WR0=(\{.*?\})',dt).group(1))
def awinfo(id):
  m=re.search(r'\n'+id+r': \{[^}]*\}\s*(/\*.*?\*/)?',aw) or re.search(r'[ ,]'+id+r': \{ kind[^}]*\}\s*(/\*.*?\*/)?',aw)
  cond=m.group(0).strip(' ,\n') if m else '확인 못 함'
  b=re.search(r'(/\*(?:(?!\*/).)*\*/\s*)?AW_BOOST\.'+id+r' = \{(.*?)\n\};',aw,re.S)
  if not b: return cond,None,[]
  head=(b.group(1) or '').strip()
  notes=[x.strip() for x in re.findall(r'//\s*(.+)',b.group(2))]
  return cond,head,notes
def lvl(v,arr,hi='높음',lo='낮음'):
  s=sorted(arr); below=sum(x<v for x in s)/(len(s)-1); above=sum(x>v for x in s)/(len(s)-1)
  return hi if above<=.25 and below>0 else lo if below<=.25 and above>0 else None
  r=0
  return hi if r>=.75 else lo if r<=.25 else None
ids=list(O)
hp=[O[i]['hpReal'] for i in ids]; dps=[O[i]['dmgReal']*(O[i]['count'] or 1)*(O[i]['burst'] or 1)/O[i]['cd'] for i in ids]
rg=[O[i]['range'] or 0 for i in ids]; sp=[H0.get(i,{}).get('spd',1) for i in ids]
def fx(s): return 1 if s.get('fx') else 0
def flash(s): return 1+fx(s)+(s.get('lux') or 0)+(1 if s.get('concept') else 0)
L=[]
L.append('# SeumArena 캐릭터 자료 (AI 참고용)\n')
L.append('작성 '+__import__('datetime').date.today().isoformat()+'. 게임 코드(현재 게임 아티팩트 빌드)를 실제로 실행해서 읽은 값이에요. 숫자는 대부분 임시값(placeholder)이라 바뀔 수 있어요.\n')
L.append('## 공통 규칙과 읽는 법\n')
L.append(f"- 실제 체력 = 원래 체력 × {C['HP_SCALE']} × 밸런스 체력 배수. 실제 한 발 피해 = 원래 피해 × {C['STAT_X']} × 캐릭터 배수(xm) × 원거리 {C['DMG_RANGED']}(원거리만) × 밸런스 피해 배수. 아래 표의 값은 모두 이렇게 계산한 실제 값이에요.")
L.append(f"- 1타일 = {C['T']}px. 사거리는 px. 스킬 쿨타임: 1번 칸 {C['CD1']}초(스킬마다 다를 수 있음), 2번 칸 {C['CD2']}초. 궁극기 기본 쿨타임 {C['ULT_CD']}초(킬하면 줄어듦).")
L.append(f"- 각성: 캐릭터마다 다른 조건으로 게이지를 채우면 {C['AWAKE_SEC']}초 각성. 각성 중에는 스킬·궁극기 충전이 {C['AW_CHG']}배 빨라요. 죽어도 게이지는 남지만 각성 효과는 끝나요.")
L.append('- 스킬은 캐릭터마다 5개가 있고, 그중 2개를 골라 들고 가요. 처음엔 2개만 열려 있고 나머지는 크리스탈 300으로 열어요. 궁극기는 잠기지 않아요.')
L.append('- 스킬·궁극기·패시브 설명은 게임 화면에 나오는 문장 그대로예요(피해 숫자는 게임이 실제 값으로 바꿔서 보여주는 값).')
L.append("- 예상 승률은 개발자 도구의 값(봇끼리 팀전 시뮬레이션 기준)이에요. 사람 플레이와는 다를 수 있어요.")
L.append("- 강점·약점은 21명 중 수치 순위(상위 25% / 하위 25%)로 기계적으로 뽑았어요. 공략법은 그 순위와 스킬 설명에서 끌어낸 일반론이고, 실제 대전으로 검증하지 않았어요.")
L.append("- 설계 의도: 코드에 캐릭터 콘셉트를 설명한 주석은 거의 없어요. 근거가 있는 것만 적었고, 각성 쪽은 '사용자와 정함(DECIDED with the user)' 주석을 그대로 옮겼어요(영어 원문).\n")
L.append('### 스킨 화려함 점수 기준 (1~7점)\n')
L.append('게임 데이터의 스킨 필드로만 매겨요. 기본 1점(색만 바뀜) + 반짝임/빛 같은 이펙트(fx)가 있으면 +1 + 게임이 정한 고급도(lux, 0~4)만큼 + 전용 모양(concept: 토르, 황금, 칠면조 같은 다른 생김새)이 있으면 +1. 실제 화면을 눈으로 비교한 점수는 아니에요.\n')
L.append('### 한눈에 보기\n')
L.append('| 캐릭터 | id | 타입 | 체력 | 한 발 피해 | 발수 | 공격 간격(초) | 초당 피해(기본) | 사거리 | 이동속도 배수 | 예상 승률 |')
L.append('|---|---|---|---|---|---|---|---|---|---|---|')
for i,d0 in zip(ids,dps):
  h=O[i]; L.append(f"| {h['name']} | {i} | {'근접' if h['type']=='melee' else '원거리'} | {h['hpReal']} | {h['dmgReal']:g} | {(h['count'] or 1)*(h['burst'] or 1)} | {h['cd']} | {d0:.0f} | {h['range']} | {H0.get(i,{}).get('spd','확인 못 함')} | {WR0.get(h['name'],'확인 못 함')}% |")
L.append('\n초당 피해(기본) = 한 발 피해 × 발수 ÷ 공격 간격. 모든 발이 맞았을 때 이론값이에요. 퍼지는 공격은 실제로 덜 맞아요.\n')
for k,i in enumerate(ids):
  h=O[i]; cond,head,notes=awinfo(i)
  L.append(f"\n---\n\n## {h['name']} ({i})\n")
  L.append(f"- 무기: {h['wname']} · {'근접' if h['type']=='melee' else '원거리'}")
  L.append(f"- 체력 {h['hpReal']} · 한 발 {h['dmgReal']:g} × {(h['count'] or 1)*(h['burst'] or 1)}발 · {h['cd']}초마다 · 사거리 {h['range']}px({(h['range'] or 0)/64:.1f}타일) · 이동속도 배수 {H0.get(i,{}).get('spd','확인 못 함')}")
  L.append(f"- 밸런스 배수(2026-11-26 1차 조정, 임시): 체력 ×{h['bal'][0]}, 피해 ×{h['bal'][1]}")
  L.append(f"- 예상 승률(개발자 도구): {WR0.get(h['name'],'확인 못 함')}%")
  if h['wdesc']: L.append(f"- 기본 공격 설명(무기 원문, 피해 숫자는 변환 전 원래 값): {h['wdesc']}")
  KN={'hit':'공격','move':'이동','buff':'강화','heal':'회복','def':'방어','zone':'장판','cc':'제어'}
  def tip(sk):
    d=sk['d']; t=[]
    if sk['k']=='move': t.append('도망이나 거리 좁히기에 아껴 두기')
    if '기절' in d or '속박' in d: t.append('맞히면 상대가 묶이니 바로 일반 공격·다른 스킬로 이어가기')
    if '벽' in d and ('넘' in d): t.append('벽 너머로 쓸 수 있어 벽 뒤 상대를 노리기')
    if '주변' in d or '범위' in d or '한 바퀴' in d: t.append('여러 명이 뭉쳤을 때 쓰면 효율이 큼')
    if '연속' in d or '연달아' in d or '발' in d and '일렬' in d: t.append('가까울수록 여러 발이 다 맞음')
    if '회복' in d or '치유' in d: t.append('체력이 깎인 뒤 쓰기')
    if '막' in d or '감소' in d: t.append('상대 공격이 몰릴 때 켜기')
    if sk['k']=='buff' and not t: t.append('싸움을 시작하기 직전에 켜기')
    return '; '.join(t) if t else '확인 못 함(설명에서 뽑을 단서 없음)'
  def awfor(n,name):
    out=[x for x in notes if re.match(r'\s*'+str(n)+r'\b',x) or (name and name in x)]
    return out
  L.append(f"\n#### 패시브 — {h['p'][0]}\n- 효과: {h['p'][1]}\n- 쿨타임: 없음(항상 켜져 있음)" if h['p'] else '\n#### 패시브 — 확인 못 함')
  ba=[x for x in notes if '일반 공격' in x or 'basic' in x.lower()]
  L.append(f"\n#### 일반 공격 — {h['wname']}\n- 한 발 {h['dmgReal']:g} × {(h['count'] or 1)*(h['burst'] or 1)}발, {h['cd']}초마다, 사거리 {h['range']}px\n- 각성 때: "+(' / '.join(ba) if ba else '확인 못 함'))
  if h['ult']:
    u=h['ult']; ur=h.get('ultr')
    L.append(f"\n#### 궁극기 — {u['name']}")
    L.append(f"- 동작·수치: {u['d']}")
    L.append(f"- 쿨타임: {C['ULT_CD']}초 기본(킬하면 줄어듦, 각성 중 2배 빨리 참)"+(' · 상황에 따라 바뀌는 효과 있음' if h['cdMul'] else ''))
    L.append(f"- 쓰는 거리: {ur[0]}~{ur[1]}px ({ur[0]/64:.1f}~{ur[1]/64:.1f}타일, 봇 기준)" if ur else '- 쓰는 거리: 확인 못 함')
    ua=[x for x in notes if '궁극기' in x or 'ult' in x.lower() or u['name'] in x]
    L.append('- 각성 때: '+(' / '.join(ua) if ua else '확인 못 함'))
    L.append(f"- 사용 팁(일반론): {tip({'k':'hit','d':u['d']})}")
  else: L.append('\n#### 궁극기 — 확인 못 함')
  L.append('\n**스킬 5개** (5개 중 2개를 골라 1번 칸·2번 칸에 넣어요. 쿨타임은 넣은 칸에 따라 달라요)\n')
  for sk in h['skills']:
    nm=sk.get('name') or '채혈 / 변신 (맞히면 이름이 바뀜)'
    c1=(sk.get('cd1') or C['CD1'])*h['skMul']; c2=C['CD2']*h['skMul']
    L.append(f"#### 스킬 {sk['n']}. {nm}")
    L.append(f"- 종류: {KN.get(sk['k'],sk['k'])}")
    L.append(f"- 동작·수치(게임 설명, 실제 피해): {sk['d']}")
    L.append(f"- 쿨타임: 1번 칸에 넣으면 {c1:g}초, 2번 칸이면 {c2:g}초"+(' (이 캐릭터는 상황에 따라 쿨타임이 바뀌는 효과가 있어 실제 값은 다를 수 있음)' if h['cdMul'] else ''))
    r=sk.get('r'); L.append(f"- 쓰는 거리: {r[0]}~{r[1]}px ({r[0]/64:.1f}~{r[1]/64:.1f}타일). 봇이 이 거리 안에서 쓰도록 정해 둔 값이고, 실제 판정 범위와 다를 수 있어요." if r else '- 쓰는 거리: 확인 못 함')
    a=awfor(sk['n'],sk.get('name'))
    L.append('- 각성 때: '+(' / '.join(a) if a else '이 스킬만 따로 바뀐다는 기록은 확인 못 함'))
    L.append(f"- 사용 팁(일반론): {tip(sk)}\n")
  st=[];wk=[]
  for nm,arr,v in [('체력',hp,h['hpReal']),('기본 초당 피해',dps,dps[k]),('사거리',rg,h['range'] or 0),('이동속도',sp,sp[k])]:
    x=lvl(v,arr)
    if x=='높음': st.append(f'{nm}{"이" if nm in ("체력",) else "가"} 21명 중 상위권')
    if x=='낮음': wk.append(f'{nm}{"이" if nm in ("체력",) else "가"} 21명 중 하위권')
  L.append('\n**강점(수치 순위)**: '+('; '.join(st) if st else '수치상 눈에 띄는 강점 없음(중간권)'))
  L.append('\n**약점(수치 순위)**: '+('; '.join(wk) if wk else '수치상 눈에 띄는 약점 없음(중간권)'))
  ks=[s['k'] for s in h['skills']]; txt=' '.join(s['d'] for s in h['skills'])+(h['ult']['d'] if h['ult'] else '')
  use=[];vs=[]
  if h['type']=='melee': use.append('근접형이라 이동기·돌진 스킬로 거리를 좁힌 뒤 싸우기'); vs.append('근접형이라 거리를 벌리고 원거리로 견제하기')
  elif (h['range'] or 0)>=sorted(rg)[15]: use.append('사거리가 길어 멀리서 견제하기'); vs.append('사거리가 길어 벽 뒤로 붙어서 가까이 싸우기')
  if '기절' in txt: use.append('기절 스킬로 상대를 묶고 연계'); vs.append('기절 스킬이 있으니 쿨타임이 돌 때 정면 접근 피하기')
  if 'move' in ks: use.append('이동기 스킬이 있어 도망·추격에 쓸 수 있음'); vs.append('이동기가 있어 쉽게 빠져나갈 수 있음')
  if '회복' in txt or '치유' in txt: use.append('회복 스킬로 오래 버티기'); vs.append('회복이 있으니 짧은 시간에 몰아서 잡기')
  if lvl(hp[k],hp)=='낮음': vs.append('체력이 낮아 집중 공격에 약함')
  L.append('\n**쓰는 법(일반론)**: '+'; '.join(use or ['확인 못 함']))
  L.append('\n**상대하는 법(일반론)**: '+'; '.join(vs or ['확인 못 함']))
  L.append('\n#### 각성 (전체 기록) (코드 주석 원문, 영어. 주석 속 피해 숫자는 변환 전 원래 값이라 실제 피해는 ×10×배수)\n')
  L.append(f"- 조건(코드 원문): `{cond[:600]}`")
  if head: L.append(f"- 정한 내용(코드 주석 원문): {re.sub(r'\s+',' ',head)[:1500]}")
  for n in notes[:20]: L.append(f"  - {n[:400]}")
  if not head and not notes: L.append('- 각성 효과 내용: 확인 못 함')
  L.append(f"- 지속 {C['AWAKE_SEC']}초, 각성 중 스킬·궁극기 충전 {C['AW_CHG']}배")
  L.append('\n**설계 의도**: ' + ({'harald':'바이킹 = 하랄드(사용자 설정). 그 외 콘셉트 기록 없음.','bow':'궁수 = 로빈 후드(사용자 설정). 그 외 기록 없음.','samurai':'쌍검 사무라이(사용자 결정, 궁극기 쌍검 난무). 그 외 기록 없음.','chef':'칠면조 시즌 캐릭터(시즌 뽑기로 해금, 시즌 뒤 크리스탈 1500 또는 골드 15000, 임시). 외형 A안(흰 조리복, 높은 모자, 빨간 스카프, 콧수염).'}.get(i,'코드 주석이나 기록에 근거 없음 — 확인 못 함')))
  L.append('\n**스킨**\n')
  L.append('| 스킨 | 가격 | 얻는 곳 | 이펙트 | 고급도 | 전용 모양 | 화려함(1~7) |')
  L.append('|---|---|---|---|---|---|---|')
  for s in sorted(h['skins'],key=flash):
    src=('길드 상점 '+str(s['gprice'])+' 길드 코인') if s.get('guild') else '시즌 한정' if s.get('seasonOnly') else ('랭크 '+s['tier']) if s.get('tier') else '프리미엄' if s.get('premium') else '상점' if s.get('price') else '기타(가격 0: 보상/뽑기 등, 확인 못 함)'
    L.append(f"| {s['name']} | {s.get('price') or '-'} | {src} | {s.get('fx') or '없음'} | {s.get('lux') or 0} | {s.get('concept') or '없음'} | {flash(s)} |")
OUTS='\n'.join(L)+'\n'
OUTS=OUTS.replace("## 셰프 (chef)","## 셰프 (chef)",1)
_i=OUTS.find("## 셰프 (chef)"); _j=OUTS.find("- 각성 효과 내용: 확인 못 함",_i)
if _i>=0 and _j>=0: OUTS=OUTS[:_j]+OUTS[_j:].replace("- 각성 효과 내용: 확인 못 함","- 각성 효과(chef.js 코드에 직접 들어 있음, 숫자는 임시): 국자를 던지면 맞은 자리에 수프 장판, 가까이 휘두르면 수프 부채꼴; 후라이팬이 한 바퀴 전체를 치고 맞은 자리에 기름 장판; 간 보기가 근처 아군도 회복(범위 3타일); 서빙이 칠면조 3개를 부채꼴로 던짐; 궁극기 거대 뒤집개가 부메랑처럼 돌아옴. 데코레이션 변화와 각 효과의 정확한 피해 숫자는 확인 못 함.",1)
open('/mnt/project-files/seumarena/docs/characters-ai.md','w').write(OUTS)
print(len('\n'.join(L)))

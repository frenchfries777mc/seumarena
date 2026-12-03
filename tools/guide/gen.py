# Builds the character part of docs/characters-ai.md (= docs/seumarena-guide.md in the repo).
# Reader-facing wiki style: no process wording; rows we cannot fill are left out.
import json,re,os,datetime
D=json.load(open('/tmp/guide/heroes.json'));O=D['out'];C=D['consts']
aw=open('/mnt/project-files/seumarena/arena-src/awaken.js').read()
dt=open('/mnt/project-files/seumarena/tools/devtool/index.html').read()
try: H0={h['id']:h for h in json.loads(re.search(r'const HERO0=(\[.*?\]);',dt).group(1))}
except Exception: H0={}
try: WR0=json.loads(re.search(r'WR0=(\{.*?\})',dt).group(1))
except Exception: WR0={}
KO=json.load(open(os.path.join(os.path.dirname(__file__),'aw_ko.json'))) if os.path.exists(os.path.join(os.path.dirname(__file__),'aw_ko.json')) else {}
COND={'sky':'천검으로 적 {n}명 맞히기','pen':'관통 마법탄 {n}번 맞히기','card':'카드 {n}장 맞히기','far':'6타일 넘게 떨어진 적에게 화살 {n}번 맞히기','dash':'대쉬로 적 {n}번 맞히기','morph':'변장한 채로 피해 {n} 주기','basic':'일반 공격 {n}번 맞히기','red':'붉은 탄환 {n}번 맞히기','dmg':'피해 {n} 주기','bul':'총알 {n}발 맞히기','stl':'숨은 상태에서 {n}번 맞히기','bomb':'폭탄으로 적 {n}명 맞히기','bnc':'튕긴 총알 {n}번 맞히기','taken':'피해 {n} 받기','chain':'끊기지 않고 {n}번 연속으로 맞히기','skh':'스킬 로켓으로 적 {n}명 맞히기','bush':'부쉬 안에서 {n}번 맞히기','heal':'회복 {n} 하기','skill':'스킬 {n}번 쓰기','ladle':'던진 국자 {n}번 맞히기','hit':'{n}번 맞히기','ko':'{n}명 처치'}
def cond(id):
  m=re.search(r"[\s,]"+id+r": \{ kind: '(\w+)', need: (\d+)",aw)
  if not m or m.group(1) not in COND: return None
  return COND[m.group(1)].format(n=m.group(2))
def notes(id):
  b=re.search(r'AW_BOOST\.'+id+r' = \{(.*?)\n\};',aw,re.S)
  if not b: return []
  out=[]
  for x in re.findall(r'//\s*(.+)',b.group(1)):
    k=KO.get(x.strip())
    if k: out.append(k)
  return out
LORE={'harald':'바이킹 하랄드.','bow':'로빈 후드를 닮은 궁수.','samurai':'칼 두 자루를 쓰는 쌍검 사무라이.','chef':'칠면조 시즌에 등장한 시즌 캐릭터. 흰 조리복과 높은 모자, 빨간 스카프와 콧수염.'}
CHEF_AW=['던진 국자: 맞은 자리에 수프 장판이 생겨요','가까이 휘두르기: 수프가 부채꼴로 퍼져요','후라이팬: 한 바퀴 전체를 치고, 맞은 자리에 기름 장판이 생겨요','간 보기: 근처 3타일 안 아군도 같이 회복해요','서빙: 칠면조 3개를 부채꼴로 던져요','거대 뒤집개: 던진 뒤짚개가 부메랑처럼 돌아와요']
ids=list(O)
hp=[O[i]['hpReal'] for i in ids]; dps=[O[i]['dmgReal']*(O[i]['count'] or 1)*(O[i]['burst'] or 1)/O[i]['cd'] for i in ids]
rg=[O[i]['range'] or 0 for i in ids]; sp=[H0.get(i,{}).get('spd',1) for i in ids]
def lvl(v,arr):
  s=sorted(arr); below=sum(x<v for x in s)/(len(s)-1); above=sum(x>v for x in s)/(len(s)-1)
  return 'hi' if above<=.25 and below>0 else 'lo' if below<=.25 and above>0 else None
def flash(s): return 1+(1 if s.get('fx') else 0)+(s.get('lux') or 0)+(1 if s.get('concept') else 0)
FX={'sparkle':'반짝임','glow':'빛남','frost':'서리','crown':'왕관','halo':'후광','electric':'전기','void':'공허'}
KN={'hit':'공격','move':'이동','buff':'강화','heal':'회복','def':'방어','zone':'장판','cc':'제어'}
def strip(t): return re.sub(r'^[^:：]{1,14}[:：]\s*','',t)
def esc(t): return str(t).replace('|','/').replace('\n',' ')
def tip(sk):
  d=sk['d']; t=[]
  if sk['k']=='move': t.append('도망치거나 거리를 좁힐 때')
  if '기절' in d or '속박' in d: t.append('맞힌 뒤 바로 공격을 이어가기')
  if '벽' in d and '넘' in d: t.append('벽 뒤 상대 노리기')
  if '주변' in d or '범위' in d or '한 바퀴' in d: t.append('적이 뭉쳤을 때')
  if '회복' in d: t.append('체력이 깎였을 때')
  if '막' in d or '감소' in d: t.append('공격이 몰릴 때')
  return ', '.join(t)
L=[]; A=L.append
A('# SeumArena 공략집\n')
A(f"*{datetime.date.today().isoformat()} 기준 · 숫자는 업데이트로 바뀔 수 있어요*\n")
A('## 기본 규칙\n')
A(f"- 스킬은 캐릭터마다 4~5개이고, 그중 2개를 골라 **1번 칸**과 **2번 칸**에 넣어요. 쿨타임은 1번 칸 {C['CD1']}초, 2번 칸 {C['CD2']}초가 기본이에요.")
A('- 처음에는 스킬 2개만 열려 있어요. 나머지는 크리스탈 300으로 열어요. 궁극기는 잠기지 않아요.')
A(f"- 궁극기 쿨타임은 {C['ULT_CD']}초이고, 적을 처치하면 줄어요.")
A(f"- **각성**: 캐릭터마다 정해진 조건을 채우면 {C['AWAKE_SEC']}초 동안 각성해요. 각성 중에는 스킬과 궁극기가 {C['AW_CHG']}배 빨리 차요. 죽으면 각성은 끝나지만 모아 둔 게이지는 남아요.")
A('- 1타일 = 64px.\n')
A('## 캐릭터 한눈에 보기\n')
A('| | 캐릭터 | 타입 | 체력 | 한 발 피해 | 공격 간격 | 사거리 |'); A('|---|---|---|---|---|---|---|')
for i in ids:
  h=O[i]; n=(h['count'] or 1)*(h['burst'] or 1)
  A(f"| <img src=\"img/heroes/{i}.png\" width=\"48\"> | [{h['name']}](#{h['name']}) | {'근접' if h['type']=='melee' else '원거리'} | {h['hpReal']:,} | {h['dmgReal']:g}{' ×'+str(n) if n>1 else ''} | {h['cd']}초 | {(h['range'] or 0)/64:.1f}타일 |")
WRL=[(O[i]['name'],WR0[O[i]['name']]) for i in ids if O[i]['name'] in WR0]
if WRL:
  A('\n### 봇 대전 승률\n'); A('| 캐릭터 | 승률 |'); A('|---|---|')
  for nm,w in sorted(WRL,key=lambda x:-x[1]): A(f'| {nm} | {w}% |')
for k,i in enumerate(ids):
  h=O[i]; n=(h['count'] or 1)*(h['burst'] or 1); AN=notes(i); used=set()
  A(f"\n---\n\n## {h['name']}\n")
  A(f"<img src=\"img/heroes/{i}.png\" width=\"180\" alt=\"{h['name']}\">\n")
  if i in LORE: A(f"*{LORE[i]}*\n")
  A('| 무기 | 타입 | 체력 | 공격 | 사거리 | 이동 속도 |'); A('|---|---|---|---|---|---|')
  sp_=H0.get(i,{}).get('spd') or 1; 
  A(f"| {h['wname']} | {'근접' if h['type']=='melee' else '원거리'} | {h['hpReal']:,} | {h['dmgReal']:g}{' × '+str(n)+'발' if n>1 else ''} · {h['cd']}초마다 | {(h['range'] or 0)/64:.1f}타일 | {'보통' if sp_==1 else ('보통의 '+str(int(sp_*100))+'%') if sp_ else ''} |\n")
  def take(pred):
    r=[x for x in AN if pred(x) and x not in used]; used.update(r); return r
  if h['p']:
    A(f"### 패시브 · {h['p'][0]}\n\n{h['p'][1]}\n")
  ba=take(lambda x: x.startswith('일반 공격'))
  if ba: A('### 일반 공격 (각성하면)\n\n'+'\n'.join('- '+strip(x) for x in ba)+'\n')
  A('### 스킬\n'); A('| 스킬 | 효과 | 쿨타임 (1번 / 2번 칸) | 각성하면 |'); A('|---|---|---|---|')
  for sk in h['skills']:
    nm=sk.get('name') or '채혈 → 변신'
    c1=(sk.get('cd1') or C['CD1'])*(h.get('skMul') or 1); c2=C['CD2']*(h.get('skMul') or 1)
    a=take(lambda x,nm=nm,n_=sk['n']: (sk.get('name') and x.startswith(sk['name'])) or re.match(r'(스킬 )?'+str(n_)+r'\b',x))
    tp=tip(sk)
    A(f"| **{esc(nm)}**<br><sub>{KN.get(sk['k'],sk['k'])}</sub> | {esc(sk['d'])}{'<br><sub>쓰기 좋은 때: '+tp+'</sub>' if tp else ''} | {c1:g}초 / {c2:g}초 | {esc(' '.join(strip(x) for x in a)) or '변화 없음'} |")
  if h['ult']:
    u=h['ult']; ua=take(lambda x: x.startswith(u['name']) or x.startswith('궁극기'))
    A(f"\n### 궁극기 · {u['name']}\n\n{u['d']}\n\n- 쿨타임 {C['ULT_CD']}초")
    if ua: A('- 각성하면: '+' '.join(strip(x) for x in ua))
  A('\n### 각성\n')
  c=cond(i)
  if c: A(f"- 조건: **{c}**")
  A(f"- {C['AWAKE_SEC']}초 동안 지속, 스킬·궁극기 충전 {C['AW_CHG']}배")
  rest=[x for x in AN if x not in used]
  if i=='chef' and not AN: rest=CHEF_AW
  for x in rest: A('- '+x)
  st=[];wk=[]
  for nm,arr,v in [('체력',hp,h['hpReal']),('공격력',dps,dps[k]),('사거리',rg,h['range'] or 0),('이동 속도',sp,sp[k])]:
    x=lvl(v,arr)
    if nm=='이동 속도': x='lo' if v<1 else None
    if x=='hi': st.append(f'{nm}이 높은 편' if nm!='사거리' else '사거리가 긴 편')
    if x=='lo': wk.append(f'{nm}이 낮은 편' if nm not in ('사거리','이동 속도') else ('사거리가 짧은 편' if nm=='사거리' else '이동 속도가 느린 편'))
  txt=' '.join(s['d'] for s in h['skills'])+(h['ult']['d'] if h['ult'] else ''); ks=[s['k'] for s in h['skills']]
  use=[];vs=[]
  if h['type']=='melee': use.append('이동 스킬로 거리를 좁힌 뒤 싸우기'); vs.append('거리를 벌리고 멀리서 견제하기')
  elif (h['range'] or 0)>=sorted(rg)[15]: use.append('긴 사거리로 멀리서 견제하기'); vs.append('벽을 끼고 가까이 붙기')
  if '기절' in txt: use.append('기절로 묶고 공격 이어가기'); vs.append('기절 스킬이 준비됐을 때 정면으로 들어가지 않기')
  if 'move' in ks: vs.append('이동 스킬로 잘 빠져나가니 쫓아가다 무리하지 않기')
  if '회복' in txt: use.append('회복으로 오래 버티기'); vs.append('짧은 시간에 몰아서 잡기')
  if lvl(hp[k],hp)=='lo': vs.append('체력이 낮아서 집중 공격에 약함')
  A('\n### 강점과 약점\n')
  if st: A('- 👍 '+', '.join(st))
  if wk: A('- 👎 '+', '.join(wk))
  if use: A('- 이렇게 써요: '+', '.join(use))
  if vs: A('- 이렇게 상대해요: '+', '.join(vs))
  A('\n### 스킨\n'); A('| 스킨 | 얻는 곳 | 효과 | 화려함 |'); A('|---|---|---|---|')
  for s in sorted(h['skins'],key=flash):
    src=('숙련도 '+['마스터 I','그랜드마스터 I','챔피언'][s['mr']-1]+' 보상') if s.get('mr') else ('길드 상점 · 길드 코인 '+str(s['gprice'])) if s.get('guild') else '시즌 한정' if s.get('seasonOnly') else ('랭크 '+s['tier']) if s.get('tier') else ('프리미엄 · '+str(s['price'])) if s.get('premium') else ('상점 · '+str(s['price'])) if s.get('price') else '보상'
    A(f"| {s['name']} | {src} | {FX.get(s.get('fx'),'없음')} | {'★'*flash(s)} |")
A('\n*화려함: 기본 ★1, 효과가 있으면 +1, 고급 스킨 등급만큼 +1~4, 전용 모양이 있으면 +1*')
open('/mnt/project-files/seumarena/docs/characters-ai.md','w').write('\n'.join(L)+'\n')
print(len('\n'.join(L)))

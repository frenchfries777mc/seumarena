import json,re,html,subprocess,os
D=json.load(open('/tmp/guide/tables.json'))
P='/mnt/project-files/seumarena/docs/characters-ai.md'
CH=open(P).read()
KIND={'g':'골드','cr':'크리스탈','rx':'랜덤 캐릭터 숙련도','cx':'고른 캐릭터 숙련도','px':'시즌 패스 XP','box':'상자','ebox':'에픽 상자','skin':'스킨','su':'잠긴 스킬 해금','tl':'칠면조 다리'}
def rw(x):
  if not isinstance(x,list) or not x: return str(x)
  k=KIND.get(x[0],x[0]); v=[str(a) for a in x[1:] if a not in (0,None)]
  return k+(' '+'~'.join(v) if v else '')
def J(v): return '```json\n'+json.dumps(v,ensure_ascii=False,indent=1)[:6000]+'\n```'
L=[]; A=L.append
A('\n---\n\n# 게임 전체 자료\n')
A('아래는 게임 코드를 실행해서 읽은 표 그대로예요. 숫자 대부분은 임시값이에요.\n')
A(f"## 버전\n\n- 앱 버전(APP_VER): {D['APP_VER']} · 시즌 번호(GAME_VER): {D['GAME_VER']}\n")
# modes
A('## 모드\n'); A('| id | 이름 | 인원 | 팀 수 | 부활 | 승리 점수 | 시간(초) | 라운드 | 맵 번호 |'); A('|---|---|---|---|---|---|---|---|---|')
for m in D['MODES']: A(f"| {m.get('id')} | {m.get('name')} | {m.get('size','')} | {m.get('teams','')} | {'예' if m.get('respawn') else '아니요'} | {m.get('win','')} | {m.get('time','')} | {m.get('rounds','')} | {','.join(map(str,m.get('maps',[]) or []))} |")
A('\n모드 그룹(3시간마다 그룹별로 n개씩 열림, GMT 자정 기준):\n')
for g in D['MODE_GROUPS']: A(f"- {g['name']}: {', '.join(g['ids'])} 중 {g['n']}개")
A(f"\n항상 위에 보이는 모드: {D['MODE_TOP']} · 연장전 최대 {D['OT_MAX']}초 · 팀 아웃 승리 점수 {D['WIN_SCORE']} · 결투 캐릭터 수 {D['DUEL_N']}\n")
A('## 맵\n'); A('| 번호 | 이름 | 크기(가로×세로 타일) |'); A('|---|---|---|')
for m in D['MAPS_INFO'] if isinstance(D['MAPS_INFO'],list) else []: A(f"| {m['i']} | {m['name']} | {m['w']}×{m['h']} |")
# karma
A('\n## 카르마 로드\n\n판마다 얻는 카르마(KARMA_TABLE): res = 승/무/패 순서, place = 등수 순서, 킬당 kill, 최대 killMax.\n'); A(J(D['KARMA_TABLE']))
A('\n카르마 로드 보상(필요 카르마 → 보상):\n')
for r in D['KARMA_ROAD']: A(f"- {r[0]}: {rw(r[1:])}")
A('\n## 상자\n\n[확률 가중치, 종류, 최소, 최대]. 열면 일반/희귀(×2, 20%)/전설(×4, 5%)로 나와요. 스킨은 항상 전설.\n')
for k,v in D['BOX_LOOT'].items():
  A(f"- {'일반 상자' if k=='box' else '에픽 상자' if k=='ebox' else k}: "+'; '.join(f"{x[0]} → {rw([x[1]]+x[2:])}" for x in v))
A('\n## 출석 보상(7일)\n')
for i,x in enumerate(D['ATT']): A(f"- {i+1}일차: {rw(x)}")
A(f"\n## 시즌 패스\n\n- 레벨당 XP {D['PASS_STEP']}, 승리 +{D['PASS_WIN']} XP\n")
for x in D['PASS']: A(f"- {x[0]}레벨: {rw(x[1:])}")
A('\n시즌 한정 스킨(SEASONS): '+json.dumps(D['SEASONS'],ensure_ascii=False))
A('\n## 칠면조 시즌 (이벤트)\n')
A(f"- 칠면조 다리로 사는 뽑기권(TK_TIX, [장수, 다리]): {D['TK_TIX']}")
A('- 뽑기 확률표(TK_DRAW): '+'; '.join(f"{x[0]} → {x[5]} {x[2]}~{x[3]}" for x in D['TK_DRAW']))
A(f"- 칠면조 스킨 가격(다리): "+', '.join(f"{s}={p}" for s,p in D['TK_SKINS']))
import datetime; A(f"- 시즌 끝: {datetime.datetime.fromtimestamp(D["TK_SEASON_END"]/1000, datetime.timezone.utc).replace(tzinfo=None).isoformat()} UTC (임시)")
A(f"- 셰프 시즌 뒤 가격: 크리스탈 {D['CHEF_PRICE']['cr']} 또는 골드 {D['CHEF_PRICE']['g']}")
A('\n## 랭크 (1:1 결투, 서버 전용)\n')
A('- 등급(이름, 단계 수): '+', '.join(f"{t[0]} {t[1]}" for t in D['RK_TIERS']))
A(f"- 단계당 점수 {D['RK_STEP']} · 밴 시간 {D['RK_BAN_S']}초")
A('- 등급 보상(등급 번호 → 보상): '); 
for k,v in D['RK_REWARD'].items(): A(f"  - {k}: "+', '.join(rw(x) for x in v))
A('\n## 숙련도(마스터리)\n')
A('- 등급: '+', '.join(f"{t[0]} {t[1]}" for t in D['MS_TIERS'])+f" · 단계당 {D['MP_STEP']}점")
A('\n## 길드\n')
A(f"- 만들기 비용: {D['G_COST']} 골드 · 역할: {', '.join(D['G_ROLE'])} · 가입 방식: {', '.join(D['G_JOIN'])}")
A('- 길드 리그: '+', '.join(x[0] for x in D['G_LEAGUES']))
A('- 길드전 보상(GW_REWARD) 계산식(코드 원문):\n```js\n'+(D.get('GW_SRC') or '확인 못 함')[:1500]+'\n```')
if isinstance(D.get('GL_XP'),list):
  A(f"\n### 길드 코인 (내 지갑)\n\n- 길드에 있을 때 이긴 경기마다 +{D['GC_WIN'][0]}~{D['GC_WIN'][1]} 코인, 기본 보유 상한 {D['GC_CAP0']} (레벨 보상으로 늘어남). 길드를 나가도 남아요.")
  A('- 길드 XP(길드 공동, 코드 주석 기준): 길드원 승리 +3~5, 부길드장 +3~7, 길드장 +5~10, 상점 구매 +10')
  A('\n### 길드 레벨\n'); A('| 레벨 | 필요 누적 XP | 보상 |'); A('|---|---|---|')
  RN={'pct':'스킬 할인 +{}%','cap':'코인 상한 +{}','slot':'할인 칸 +{}','tier':'{}티어 스킨 열림'}
  for i,x in enumerate(D['GL_XP']):
    r=D['GL_REW'][i] if i<len(D['GL_REW']) else None
    A(f"| {i+1} | {x} | {RN.get(r[0],r[0]).format(r[1]) if r else '-'} |")
  A(f"\n### 길드 상점\n\n- 잠긴 스킬 할인: 원래 {D['GS_SK']} 길드 코인, 기본 할인 {D['GS_DISC0']}%, 기본 {D['GS_SLOTS0']}칸 (레벨 보상으로 늘어남)")
  A('- 길드 스킨(1티어는 처음부터, 2·3티어는 길드 레벨로 열림). 가격(길드 코인)은 [앞 두 캐릭터, 뒤 두 캐릭터]:')
  for t,arr in D['GS_SKINS'].items(): A(f"  - {t}티어 {D['GS_PRICE'][t]}: "+', '.join(f"{x[2]}({x[1]})" for x in arr))
  A('- 숫자는 모두 임시값이에요(코드 주석).')
gc=subprocess.run("grep -l '길드 코인' /mnt/project-files/seumarena/arena-src/*.js | grep -v bundle",shell=True,capture_output=True,text=True).stdout.strip()

A('\n## 업적과 칭호\n')
for a in D['ACHS']: A(f"- {a['txt']} (목표 {a.get('n')})")
A('\n칭호: '+', '.join(f"{v}({k})" for k,v in D['TITLES'].items()))
A('\n## 상점 가격\n')
A(f"- 잠긴 스킬 해금: 크리스탈 {D['SK_PRICE']} · 승리 시 크리스탈 +{D['WIN_CR']} · 신규 스킨 {D['NEW_SKIN_PRICE']} · 프리미엄 스킨 {D['PREMIUM_SKIN_PRICE']}")
A('- 상점 이모티콘: '+', '.join(f"{e[0]} {e[1]} {e[2]}" for e in D['SHOP_EMOTES']+D['MORE_EMOTES']))
A('\n## 모든 꾸미기 아이템\n'); A('| id | 종류 | 캐릭터 | 이름 | 가격 | 이펙트 |'); A('|---|---|---|---|---|---|')
CAT={'skin':'스킨','name':'이름표','kfx':'처치 효과','pose':'승리 포즈','bcol':'몸 색','emo':'이모티콘'}
for k,v in D['COSMETICS'].items():
  if v.get('cat')=='_internal': continue
  A(f"| {k} | {CAT.get(v.get('cat'),v.get('cat'))} | {v.get('char','-')} | {v.get('name')} | {v.get('price','-')} | {v.get('fx','-')} |")
A('\n## 봇 난이도(AI_LV)\n'); A(J(D['AI_LV']))
# news
A('\n## 게임 안 신문(뉴스)\n')
try:
  n=json.load(open('/mnt/project-files/seumarena/news/news.json')); A(f"news.json 기준(마지막 갱신 {n['updated']}). 실제 서비스 뉴스는 Supabase 표에서 오는데 여기서는 접속이 막혀 읽지 못했어요 — 그 이후 글은 확인 못 함.\n")
  for x in n['news']: A(f"- {x.get('date')} [{x.get('kind')}] {x.get('title')}: {x.get('body')}")
except Exception as e: A('확인 못 함')
# versions
A('\n## 버전 내역과 패치노트 (병합된 PR)\n')
try:
  out=subprocess.run(['gh','api','--paginate','repos/frenchfries777mc/seumarena/pulls?state=closed&per_page=100','--jq','.[] | select(.merged_at) | [.number,.merged_at,.title,(.body//"")] | @json'],capture_output=True,text=True,timeout=120).stdout
  rows=sorted([json.loads(l) for l in out.splitlines() if l.strip()],key=lambda r:-r[0])
  for n_,t,ti,b in rows:
    b=re.sub(r'https://claude\.ai/\S+','',b); b=re.sub(r'(---\s*)?_?Generated by.*|🤖 Generated.*','',b,flags=re.S).strip()
    A(f"### PR {n_} — {t[:10]} — {ti}\n\n{b[:2500]}\n")
  if not rows: A('확인 못 함')
except Exception as e: A('확인 못 함')
# site
A('\n## 사이트 (frenchfries777.com/seumarena/site, site-src 기준)\n')
for f in ['index.html','tips.html','community.html']:
  p='/mnt/project-files/seumarena/site-src/'+f
  if not os.path.exists(p): A(f'- {f}: 확인 못 함'); continue
  t=open(p).read(); t=re.sub(r'<(script|style)[^>]*>.*?</\1>','',t,flags=re.S); t=html.unescape(re.sub(r'<[^>]+>',' ',t)); t=re.sub(r'\s+',' ',t).strip()
  A(f"### {f}\n\n{t[:4000]}\n")
A('\n사이트 원본 폴더의 내용이고, 실제 배포된 사이트와 다를 수 있어요.\n')
TOC="""## 목차

- [캐릭터 21명](#한눈에-보기)
- [버전](#버전) · [모드](#모드) · [맵](#맵) · [카르마 로드](#카르마-로드) · [상자](#상자) · [출석](#출석-보상7일) · [시즌 패스](#시즌-패스) · [칠면조 시즌](#칠면조-시즌-이벤트)
- [랭크](#랭크-11-결투-서버-전용) · [숙련도](#숙련도마스터리) · [길드](#길드) · [업적·칭호](#업적과-칭호) · [상점](#상점-가격) · [꾸미기 전부](#모든-꾸미기-아이템) · [봇](#봇-난이도ai_lv)
- [뉴스](#게임-안-신문뉴스) · [버전 내역·패치노트](#버전-내역과-패치노트-병합된-pr) · [사이트](#사이트-frenchfries777comseumarenasite-site-src-기준)
"""
i=CH.find('## 공통 규칙')
CH=CH[:i]+TOC+'\n'+CH[i:]
open(P,'w').write(CH+'\n'.join(L)+'\n')
print(len(CH)+len('\n'.join(L)))

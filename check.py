"""Run by GitHub before the site is published. Stops an update that would break the site or show the answers of a locked mock."""
import datetime, json, re, sys
t = open('data.js', encoding='utf-8').read()
sets = json.loads(re.search(r'^const SETS=(.*);$', t, re.M)[1]); bad = []
today = (datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(hours=5.5)).date().isoformat()      # India
if len([s for s in sets if s['kind'] == 'past']) < 14 or len(re.search(r'^const CH=(.*)$', t, re.M)[1]) < 1000000: bad.append('past papers or chapters are missing')
for s in sets:
    if s['kind'] != 'mock': continue
    if len(s['q']) != 16: bad.append(f"{s['id']} does not have 16 questions")
    keys = set().union(*[q.keys() for q in s['q']])
    if s['locked'] and keys & set('aSIWKr') | keys & {'also'}: bad.append(f"{s['id']} is locked but shows answers")
    if not s['locked'] and s['due'] > today: bad.append(f"{s['id']} is open before {s['due']}")
    if s['opens'] > today: bad.append(f"{s['id']} is published before {s['opens']}")
if bad: sys.exit('\n'.join(bad))
print(len(sets), 'papers and mocks,', sum(len(s['q']) for s in sets), 'questions: ready to publish')

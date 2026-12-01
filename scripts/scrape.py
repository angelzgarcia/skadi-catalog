import json, re, sys, time, os, urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

D = os.path.dirname(os.path.abspath(__file__))
urls = open(os.path.join(D, 'cold.txt')).read().split()
out_path = os.path.join(D, 'raw.jsonl')
done = set()
if os.path.exists(out_path):
    for line in open(out_path, encoding='utf8'):
        try:
            done.add(json.loads(line)['_url'])
        except Exception:
            pass
todo = [u for u in urls if u not in done]
H = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36'}
RX = re.compile(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', re.S)


def get(u):
    for attempt in range(3):
        try:
            html = urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=30).read().decode('utf8')
            m = RX.search(html)
            if not m:
                return {'_url': u, '_err': 'nodata'}
            pp = json.loads(m.group(1))['props']['pageProps']
            p = pp.get('productInitial')
            if not p:
                return {'_url': u, '_err': 'noproduct'}
            p['_url'] = u
            return p
        except Exception as e:
            err = str(e)
            time.sleep(1.5 * (attempt + 1))
    return {'_url': u, '_err': err}


n = 0
with open(out_path, 'a', encoding='utf8') as f, ThreadPoolExecutor(8) as ex:
    futs = [ex.submit(get, u) for u in todo]
    for fu in as_completed(futs):
        f.write(json.dumps(fu.result(), ensure_ascii=False) + '\n')
        n += 1
        if n % 250 == 0:
            f.flush()
            print(n, '/', len(todo), flush=True)
print('DONE', n)

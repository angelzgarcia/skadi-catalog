import json, os, sys, collections, re

D = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]

GROUPS = [
    ('chamarras', 'Chamarras', {'CHAMARRA'}),
    ('abrigos', 'Abrigos y gabardinas', {'ABRIGO', 'GABARDINA', 'SACO'}),
    ('sudaderas', 'Sudaderas', {'SUDADERA'}),
    ('sueteres', 'Suéteres y ensambles', {'SWEATER', 'ENSAMBLE'}),
    ('chalecos', 'Chalecos', {'CHALECO'}),
    ('capas', 'Capas y ponchos', {'PONCHO/CAPA'}),
    ('pijamas', 'Pijamas y mamelucos', {'PIJAMA', 'MAMELUCO', 'CAMISON'}),
    ('botas', 'Botas y botines', {'BOTA'}),
    ('pantuflas', 'Pantuflas', {'PANTUFLA'}),
    ('accesorios', 'Gorros, guantes y bufandas', {'GORRO/BOINA', 'GUANTES', 'BUFANDA', 'COORDINADO'}),
    ('cobijas', 'Cobijas y frazadas', {'COBIJA/COLCHA/COBERTOR', 'FRAZADA'}),
    ('abrigadora', 'Más ropa abrigadora', set()),
]
SUB2G = {s: g[0] for g in GROUPS for s in g[2]}

SPEC_LABELS = [
    ('id_art', 'Número de artículo'), ('modelo', 'Modelo'), ('licencia', 'Licencia'),
    ('cuello', 'Cuello'), ('frente', 'Frente'), ('manga', 'Manga'), ('largo', 'Largo'),
    ('material', 'Material'), ('tipo_material', 'Tipo de material'), ('submaterial_textil', 'Submaterial textil'),
    ('submaterial_piel', 'Submaterial piel'), ('material_forro', 'Material del forro'),
    ('material_plantilla', 'Material de plantilla'), ('material_de_suela', 'Material de suela'),
    ('submaterial_suela', 'Submaterial de suela'), ('tipo_suela_tacon', 'Tipo de suela / tacón'),
    ('altura_tacon', 'Altura de tacón'), ('grosor_tacon', 'Grosor de tacón'), ('horma', 'Horma'),
    ('acabado', 'Acabado'), ('distintivos', 'Distintivos'), ('tipo_corte', 'Tipo de corte'),
    ('tipo_seguridad', 'Seguridad'), ('tecnologia', 'Tecnología'), ('caracteristica', 'Característica'),
    ('tipo_accesorio', 'Tipo de accesorio'), ('nro_piezas', 'Número de piezas'), ('tamano', 'Tamaño'),
    ('forma', 'Forma'), ('detalle', 'Detalle'), ('area_uso', 'Área de uso'), ('color', 'Color'),
]
SKIP_VALUES = {'', 'NO APLICA', 'N/A', 'NA', 'NINGUNO', '0', 'no_selection'}


def title(s):
    s = s.strip().lower()
    small = {'de', 'y', 'con', 'en', 'la', 'el', 'para', 'a', 'del', 'los', 'las'}
    return ' '.join(w if (i and w in small) else w[:1].upper() + w[1:] for i, w in enumerate(s.split()))


def num(v):
    try:
        return float(v)
    except Exception:
        return 0.0


rows = [json.loads(l) for l in open(os.path.join(D, 'raw.jsonl'), encoding='utf8')]
products = []
seen = set()
for r in rows:
    if r.get('_err') or r.get('status') != 1:
        continue
    a = {x['attribute_code']: x['value'] for x in r.get('custom_attributes', [])}
    sub = (a.get('subcategoria') or '').upper()
    cat = (a.get('categoria') or '').upper()
    g = SUB2G.get(sub)
    if not g and cat == 'ROPA ABRIGADORA':
        g = 'abrigadora'
    if not g:
        continue
    if sub == 'CHALECO' and 'VESTIR' in cat:
        continue
    imgs = r.get('image_urls') or []
    price = num(a.get('price_customer'))
    if not imgs or price <= 0 or r['sku'] in seen:
        continue
    seen.add(r['sku'])

    prev = num(a.get('previous_price'))
    old = prev if (a.get('offer_flag_customer') and prev > price) else None

    order = []
    for part in (a.get('size_list') or '').split(','):
        if '|' in part:
            order.append(part.split('|', 1)[1].strip())
    child_sizes = []
    for c in r.get('children') or []:
        ca = {x['attribute_code']: x['value'] for x in c.get('custom_attributes', [])}
        if ca.get('size_label'):
            child_sizes.append(ca['size_label'])
    sizes = sorted(set(child_sizes), key=lambda s: order.index(s) if s in order else 999) if child_sizes else order

    specs = []
    for k, lbl in SPEC_LABELS:
        v = a.get(k)
        if isinstance(v, str) and v.strip() and v.strip().upper() not in SKIP_VALUES:
            specs.append([lbl, v.strip() if k == 'id_art' else title(v)])

    desc = (a.get('short_description') or a.get('description') or '').strip()
    desc = re.sub(r'<[^>]+>', ' ', desc)
    desc = re.sub(r'\s+', ' ', desc).strip()

    products.append({
        'id': r['sku'],
        'slug': a.get('url_key') or r.get('_url', '').rsplit('/', 1)[-1],
        'name': title(r['name']),
        'brand': title(a.get('marca_price') or ''),
        'section': 'Hogar' if (a.get('division') or '').upper() == 'HOME' else title(a.get('seccion') or ''),
        'division': title(a.get('division') or ''),
        'category': title(cat),
        'sub': title(sub),
        'group': g,
        'price': price,
        'member': num(a.get('price_member')) or None,
        'old': old,
        'img': imgs,
        'color': title(a.get('color') or ''),
        'hex': a.get('hex_color_code') or None,
        'colors': [{'id': c['sku'], 'name': title(c.get('color_name') or ''), 'hex': c.get('color_hex')}
                   for c in (r.get('color_variations') or [])],
        'sizes': sizes,
        'desc': desc,
        'specs': specs,
        'care': (a.get('care_instructions') or '').strip() or None,
        'catalogs': [s.strip() for s in (a.get('catalogs_names') or '').split(',') if s.strip()],
        'kw': (a.get('keywords') or '').replace(',', ' ').lower(),
        'isNew': bool(r.get('is_new')),
        'url': 'https://www.priceshoes.com/productos/' + (a.get('url_key') or r['sku']),
    })

ids = {p['id'] for p in products}
for p in products:
    p['colors'] = [c for c in p['colors'] if c['id'] in ids]
    if len(p['colors']) < 2:
        p['colors'] = []
    for k in [k for k, v in p.items() if v in (None, [], '', False)]:
        del p[k]

groups = [{'id': g[0], 'label': g[1], 'count': sum(1 for p in products if p['group'] == g[0])} for g in GROUPS]
groups = [g for g in groups if g['count']]
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump({'generatedAt': '2026-11-30', 'source': 'https://www.priceshoes.com', 'groups': groups, 'products': products},
          open(OUT, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(products), os.path.getsize(OUT) // 1024, 'KB')
for g in groups:
    print(g)
print(collections.Counter(p['section'] for p in products))

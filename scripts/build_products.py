"""Turn saved Digikala category pages into src/data/products.json.

Usage: python3 scripts/build_products.py FOLDER

FOLDER holds one JSON file per public category page, with the page as markdown
in "markdown" and its address in "metadata.sourceURL" (what Firecrawl saves).
Only facts written in the product title are used. Nothing is guessed, and
products without a price or a readable model name are left out.
Products in src/data/checked.json were checked by hand: their names and specs
stay, and only the price and rating are updated.
"""
import collections, glob, json, re, sys

HERE = "src/data/"
PHOTOS = "https://dkstatics-public.digikala.com/digikala-products/"
DIGITS = str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩‑’", "01234567890123456789-'")

BRANDS = """ردراگون=Redragon اونیکوما=Onikuma ریزر=Razer بلادی=Bloody|استیل سریز=SteelSeries|هایپرایکس=HyperX|کورسیر=Corsair
لاجیتک=Logitech|لاجی کی=Logi K|لاجی=Logitech|گیم دیاس=Gamdias|ایکس پی-پروداکت=XP Product|ایکس پی پروداکت=XP Product|پی های تک=P Hightech
تسکو=TSCO|هیسکا=Hiska|ایسوس=ASUS|ام اس آی=MSI|ال جی=LG|سامسونگ=Samsung|گیگابایت آروس=Gigabyte AORUS|گیگابایت=Gigabyte|بنکیو=BenQ
ویوسونیک=ViewSonic|شیائومی=Xiaomi|کولر مستر=Cooler Master|کولرمستر=Cooler Master|مستر تک=Master Tech|مسترتک=Master Tech|جی پلاس=GPlus
فاطر=Fater|تویستد مایندز=Twisted Minds|ایکس ویژن=X.Vision|کووری=Koorui|انت گیمر=Antgamer|لنوو=Lenovo|اچ پی=HP|ایسر=Acer|دل=Dell
مایکروسافت=Microsoft|سونی=Sony|نینتندو=Nintendo|سگا=SEGA|مچر=Macher|میچر=Macher|گیمسر=GameSir|آی تی لینک=ITLink|ایت بیت دو=8BitDo
فیلیپس=Philips|مانبا=Manba|پاناتک=Panatech|ماچنیک=Machenike|پی-نت=P-net|پی نت=P-net|گرین لاین=Green Lion|گرین تری=Green Tree|گرین=Green
رپو=Rapoo|لایماید=Limeide|آئولا=AULA|گراوا استار=GravaStar|گراواستار=GravaStar|فنتک=Fantech|ایلون=Elon|کیکورن=Kakkoren|آجز=Ajazz
میتسوشیدا=Mitsushida|جنیوس=Genius|جرتک=Jertech|یسیدو=Yesido|بیاند=Beyond|نوفی=NuPhy|تی ولف=T-Wolf|آر هشت=R8|اچ اکس اس جی=HXSJ
پرودو=Porodo|ریمکس=Remax|اکسون=Axon|دی ایکس ریسر=DXRacer|اف اس پی=FSP|گیمر استورم=GamerStorm|تک زون=Tech Zone|گیم مکس=GameMax
دیپ کول=DeepCool|جی بی ال=JBL|فای فاین=Fifine|یوسیتک=Usitech|میزاکس=Mizax|دابی=Dobe|متا=Meta|وویو=Vyvyo|دوپریم=Dopreme|هایلو=Haylou
ممو=Memo|پاوان=Pawan|فلای دیجی=Flydigi|ارلدام=Earldom|تکنو میشن=Techno Mission|تکن موشن=Techno Motion|میشن=Mission|بلک شارک=Black Shark
سابیت=Sabit|دی-نت=D-net|زورنهر=Zornehr|تی-دگر=T-Dagger|دیوایپارد=Devipard|اتک گیر=Attack|ریث=Rith|فرست بلاد=First Blood|اوادن=Evaden
لوتوس=Lotus|لومینوس=Luminous|گلداسکار=Gold Oscar|گلد اسکار=Gold Oscar|آی تی ان تی=TNT|تی ان تی=TNT|مکس تاچ=Max Touch|ای او سی=AOC|بوکو=Boko
کادی نو=Cadeno|کاد گستر=Cad Gostar|میزیمو=Mizimo|ریدمکس=RAIDMAX|پلی سیت=Playseat|وارنا=Varna|ویوان=Vivan|داوینکس=Davinex|اینتل=Intel"""
BRAND = {}
for part in re.split(r"[|\n]", BRANDS):
    # The first line lists single words without a separator.
    pairs = part.split() if part.count("=") > 1 else [part]
    for pair in pairs:
        key, value = pair.split("=")
        BRAND[key] = value
# Names I could not match to an official spelling stay out of the brand list.
for unsure in ("کیکورن", "ایلون", "سابیت", "زورنهر", "ریث", "اوادن", "لوتوس",
               "لومینوس", "اتک گیر", "دیوایپارد", "وویو", "دوپریم", "یوسیتک"):
    BRAND.pop(unsure, None)
BRAND_RE = re.compile(r"(?<![آ-ی])(" + "|".join(sorted(map(re.escape, BRAND), key=len, reverse=True)) + r")(?![آ-ی])")
LATIN_BRANDS = ["Razer", "Redragon", "Onikuma", "ASUS", "MSI", "Lenovo", "Logitech", "HyperX", "Samsung", "TSCO", "GameSir"]

GAMING = re.compile("گیم|بازی|gaming", re.I)
GAMING_BRAND = re.compile("ردراگون|ریزر|اونیکوما|بلادی|استیل سریز|هایپرایکس|کورسیر|razer|redragon|onikuma|ROG|TUF", re.I)

WORDS = [("پلی استیشن", "PlayStation"), ("پی اس", "PS"), ("ایکس باکس", "Xbox"), ("نینتندو", "Nintendo"),
         ("گیم استیک", "Game Stick"), ("دوال سنس", "DualSense"), ("اسلیم", "Slim"), ("پرو", "Pro"), ("پلاس", "Plus"),
         ("اولترا", "Ultra"), ("مشکی", "Black"), ("سفید", "White"), ("صورتی", "Pink"), ("قرمز", "Red"), ("آبی", "Blue"),
         ("سبز", "Green"), ("بنفش", "Purple"), ("طوسی", "Gray"), ("خاکستری", "Gray"), ("مینی", "Mini"), ("لایت", "Lite")]


def clean(text):
    text = re.sub("^سفارشی", "", text)
    text = text.replace("ي", "ی").replace("ك", "ک").replace("\\", "")
    text = re.sub("[\u200c\u00a0]", " ", text)
    text = re.sub("[\u200b-\u200f\u064b-\u0652\u202a-\u202e\ufeff]", "", text).translate(DIGITS)
    text = re.sub("بی ?سیم", "بی سیم", text)
    return re.sub(r"\s+", " ", text).strip()


def read(folder):
    """All products on the saved pages, in the order of the pages."""
    found = {}
    card = re.compile(r"!\[([^\]]*)\]\(" + re.escape(PHOTOS) + r"([^)?]+)[^)]*\)((?:(?!!\[[^\]]*\]\(" + re.escape(PHOTOS)
                      + r").)*?)\]\(https://www\.digikala\.com/product/dkp-(\d+)", re.S)
    for file in sorted(glob.glob(folder + "/*.json")):
        page = json.load(open(file))
        if "markdown" not in page or "/search/" not in page["metadata"].get("sourceURL", ""):
            continue
        for alt, photo, body, number in card.findall(page["markdown"]):
            title = re.search(r"\*\*(.+?)\*\*", body, re.S)
            rest = body[title.end():] if title else body
            tokens = [t.strip().translate(DIGITS) for t in rest.replace("\\", "").split("\n")]
            prices = sorted(int(re.sub("[,٬]", "", t)) for t in tokens if re.fullmatch(r"\d{1,3}([,٬]\d{3})+", t))
            if not prices:
                continue  # sold out
            scores = [float(t) for t in tokens if re.fullmatch(r"[0-5](\.\d)?", t)]
            found.setdefault(number, dict(title=clean(title[1] if title else alt), image=photo, price=prices[0],
                                          listPrice=prices[-1] if len(prices) > 1 else None,
                                          score=scores[0] if scores and scores[0] >= 1 else None))
    return found


def category(n):
    gaming = GAMING.search(n) or GAMING_BRAND.search(n)
    if re.match("(ماوس|موس) ?پد", n): return "mousepad" if gaming else None
    if re.match("(هدست|عینک) واقعیت", n): return "accessory"
    if re.match("هدست|هدفون|هندزفری", n): return "headset" if gaming else None
    if re.match("کیبورد|ست گیم|ست ماوس|مینی کیبورد", n): return "keyboard"
    if re.match("ماوو?س|موس", n): return "mouse" if gaming else None
    if re.match("(مجموعه )?کنسول", n): return "console"
    if re.match("دسته", n): return "accessory" if re.search("L1R1|trigger", n, re.I) else "controller"
    if re.match("بازی", n): return "game"
    if re.match("مانیتور", n): return "monitor"
    if re.match("لپ ?تاپ", n): return "laptop"
    if re.match("کامپیوتر|دسکتاپ", n): return "pc"
    if re.match("صندلی", n): return "chair" if gaming else None
    return "accessory" if any(re.search(p, n) for p, _ in ACCESSORIES) else None


ACCESSORIES = [("گیفت کارت|کیت کیبورد|ماژول|^آنالوگ|ذغال|مبلمان|چرخ|کنترل", None), ("پایه شارژ", "charging stand"), ("پایه|استند", "stand"),
               ("کیف|کوله", "carry case"), ("خنک کننده", "cooling fan"), ("آیکون لایت|لایت باکس", "icon light"),
               ("برچسب|استیکر", "sticker"), ("محافظ دسته|روکش دسته|قاب دسته", "controller cover"), ("روکش آنالوگ", "thumb grips"),
               ("فرمان بازی", "racing wheel"), ("باتری", "battery pack"), ("کارت حافظه", "memory card"),
               ("L1R1|[Tt]rigger", "phone trigger buttons"), ("مبدل", "adapter"), ("درایو نوری", "disc drive"), ("واقعیت مجازی", "VR headset")]


def tidy(text):
    """Keep the Latin part of a text."""
    for fa, en in WORDS:
        text = re.sub(f"(?<![آ-ی]){fa}(?![آ-ی])", f" {en} ", text)
    text = re.sub(r"[^\x20-\x7eö]", " ", text)
    text = re.sub(r"[|_;*]+", " ", text)
    text = re.sub(r"\(\s*\)|\s[-.,:/&+!]+(?=\s|$)|^[\s\-.,:/&+!)]+", " ", text)
    text = re.sub(r"\s+", " ", text).strip(" -.,:/(")
    words = []
    for word in text.split():
        if not words or words[-1].lower() != word.lower():
            words.append(word)
    half = len(words) // 2
    if half and " ".join(words[:half]).lower() in " ".join(words[half:]).lower():
        words = words[half:]  # the title says the model twice
    return " ".join(words)


def unit(text):
    """1TB -> 1 TB, RX-580 -> RX 580, FULL HD -> Full HD."""
    text = re.sub(r"(\d) ?([GT]B)$", r"\1 \2", text, flags=re.I)
    text = re.sub(r"^(RTX|GTX|RX)[ -]?", lambda m: m[1].upper() + " ", text, flags=re.I)
    return "Full HD" if re.fullmatch(r"full ?hd|fhd", text, re.I) else text


def pack(n):
    found = re.search(r"(?:بسته|مجموعه|پک) ?(\d+|دو|سه|چهار) ?عددی", n)
    return {"دو": "2", "سه": "3", "چهار": "4"}.get(found[1], found[1]) if found else None


def model(n):
    text = n.split("مدل", 1)[1] if "مدل" in n else re.sub(BRAND_RE, " ", n)
    text = re.split(r" با |،| دارای | به همراه | مناسب | سایز | ظرفیت | ریجن | اتصال | مخصوص | مجهز | بسته | مجموعه | پردازنده | طرح | بدون ", " " + text + " ")[0]
    return tidy(text)


def first(pattern, n, form="{}"):
    found = re.search(pattern, n, re.I)
    return form.format(*found.groups()) if found else None


PLATFORMS = [("PS VR2", r"PS ?VR ?2"), ("PS5", r"PS ?5|(?:PlayStation|پلی استیشن) ?5"), ("PS4", r"PS ?4|(?:PlayStation|پلی استیشن) ?4"),
             ("PS3", r"PS ?3|پلی استیشن ?3"), ("PS2", r"PS ?2|پلی استیشن ?2"), ("PS1", r"PS ?1|پلی استیشن ?1"),
             ("Xbox 360", r"X ?box ?360|ایکس باکس ?360"), ("Xbox Series", r"xbox series|سریس|Series ?[SX]"), ("Xbox One", r"xbox one"),
             ("Xbox", r"xbox|ایکس باکس"), ("Nintendo Switch 2", r"switch 2"), ("Nintendo Switch", r"switch|سوییچ|سوئیچ")]


def platforms(n):
    names = [name for name, pattern in PLATFORMS if re.search(pattern, n, re.I)]
    if "Xbox Series" in names or "Xbox One" in names or "Xbox 360" in names:
        names = [x for x in names if x != "Xbox"]
    if "Nintendo Switch 2" in names: names = [x for x in names if x != "Nintendo Switch"]
    if "PS VR2" in names: names = ["PS VR2"]
    return names


def common_specs(n, kind):
    s = {}
    wired = re.search("با ?سیم|سیمی|سیم دار|کابل", n)
    wireless = "بی سیم" in n or "بلوتوث" in n or re.search("wireless|دانگل|سه حالته", n, re.I)
    if kind in ("headset", "mouse", "keyboard", "controller"):
        ways = []
        if wireless: ways.append("Wireless")
        elif wired: ways.append("Wired")
        if re.search("بلوتوث|bluetooth", n, re.I): ways.append("Bluetooth")
        if "دانگل" in n: ways.append("USB dongle")
        if "3.5" in n and kind == "headset": ways.append("3.5 mm jack")
        if ways: s["connection"] = ", ".join(ways)
    if kind != "laptop" and re.search("RGB", n): s["lighting"] = "RGB"
    if kind == "headset":
        s["driver"] = first(r"درایور(?:های)? (\d+) میلی", n, "{} mm")
        noise = [x for x, p in (("Microphone (ENC)", "ENC"), ("Active (ANC)", "ANC|نویز کنسلینگ فعال|حذف نویز فعال")) if re.search(p, n)]
        s["noise"] = ", ".join(noise) or None
    if kind == "keyboard":
        colour = next((en for fa, en in (("قرمز", "red"), ("آبی", "blue"), ("قهوه ای", "brown")) if re.search(f"سوی?ی?ئ?یچ[^،]*{fa}", n)), None)
        if re.search("مکانیکال|مکانیکی|mechanical", n, re.I) and "شبه مکانیکال" not in n: s["switch"] = "Mechanical" + (f", {colour}" if colour else "")
        elif re.search("ممبر", n): s["switch"] = "Membrane"
        s["layout"] = "Full size" if re.search(r"full.?size", n, re.I) else "Tenkeyless" if re.search("tenkeyless", n, re.I) else None
        if re.search("anti.?ghost", n, re.I): s["antiGhosting"] = "Yes"
    if kind in ("monitor", "laptop"):
        s["screen"] = first(r"(\d{2}(?:\.\d+)?) ?(?:اینچ|inch)", n, "{} inch")
        s["resolution"] = first(r"(WQXGA\+?|WUXGA|WQHD|UWQHD|QHD\+?|UHD|4K|Full HD|FHD\+?|2\.?5?K)", n)
        s["panel"] = first(r"(Fast IPS|IPS|Mini.?LED|QD-OLED|OLED|VA|TN)(?![A-Za-z])", n)
        s["refresh"] = first(r"(?<!\d)([1-9]\d{1,2}) ?(?:هرتز|Hz)", n, "{} Hz")
        if "خمیده" in n: s["shape"] = "Curved"
    if kind in ("laptop", "pc"):
        s["cpu"] = first(r"((?:Core )?(?:Ultra [579][ -]\w+|i[3579][- ]?\w{4,8})|Ryzen(?: AI)?(?: Max\+?)? ?[3579]?[ -]?(?:HX ?)?\w{3,7})", n)
        s["gpu"] = first(r"((?:RTX|GTX|RX)[ -]?\d{3,4}(?: ?(?:XT|Ti|SUPER|M))?)", n)
        s["memory"] = first(r"(?:رم|RAM)[^،]{0,25}?(\d+) ?GB", n, "{} GB") or first(r"(\d+) ?GB (?:رم|DDR|LPDDR)", n, "{} GB")
        s["storage"] = first(r"SSD[^،]{0,20}?(\d+ ?[GT]B)", n) or first(r"(\d+ ?[GT]B) SSD", n)
    if kind == "console":
        amount = re.search("ظرفیت ([\\d.]+) (گیگابایت|ترابایت)", n)
        if amount: s["storage"] = amount[1] + (" GB" if amount[2] == "گیگابایت" else " TB")
        s["region"] = "Europe" if "اروپا" in n else first(r"ریجن (\d)", n, "Region {}")
    if kind in ("controller", "accessory") and platforms(n): s["worksWith"] = ", ".join(platforms(n))
    if kind == "mousepad":
        s["size"] = first(r"(\d{2,3}) ?[x×*] ?(\d{2,3})", n, "{} × {} cm")
    if pack(n): s["inBox"] = f"{pack(n)} pieces"
    return {k: unit(v.strip()) for k, v in s.items() if v}, bool(wireless)


def describe(kind, n, s, wireless):
    lead = "Wireless " if wireless else "Wired " if s.get("connection", "").startswith("Wired") else ""
    light = " with RGB lights" if "lighting" in s else ""
    a = lambda text: text[0].upper() + text[1:] + "."
    if kind in ("headset", "mouse"): return a(f"{lead}gaming {kind}{light}")
    if kind == "keyboard":
        item = "keyboard and mouse set" if re.search("ماوس|موس|^ست", n) else "keyboard"
        style = s.get("switch", "").split(",")[0].lower()
        return a(f"{lead}{style + ' ' if style else ''}gaming {item}{light}")
    if kind == "controller": return a(f"{lead}game controller" + (f" for {s['worksWith']}" if "worksWith" in s else ""))
    if kind == "console": return "Handheld game console." if re.search("قابل حمل|پرتابل|دستی", n) else "Game console."
    if kind == "monitor": return a(" ".join(filter(None, [s.get("shape", "").lower(), "gaming monitor", f"with {s['refresh']}" if "refresh" in s else ""])))
    if kind == "laptop" or kind == "pc":
        parts = [f"{s[key]} {word}" for key, word in (("gpu", "graphics"), ("memory", "memory"), ("storage", "storage")) if key in s]
        return a(("gaming laptop" if kind == "laptop" else "gaming computer") + (" with " + ", ".join(parts) if parts else ""))
    return {"mousepad": "Gaming mouse pad.", "chair": "Gaming chair."}[kind]


def game(n):
    text = re.sub(r"^بازی( ویدیویی)?", "", n)
    where = platforms(re.split("مخصوص|مناسب", text, maxsplit=1)[1]) if re.search("مخصوص|مناسب", text) else platforms(text)
    if not where: return None
    where = " / ".join(where)
    edition = first(r"نسخه ([A-Za-z][\w' ]*?(?: Edition)?)(?= مخصوص|$|\s*[آ-ی])", text)
    if edition and re.search("^standard", edition, re.I): edition = None
    title = tidy(re.split("مخصوص|مناسب|نسخه|نشر|ریجن", text.split("مدل", 1)[-1] if re.match(r"\s*سونی مدل", text) else text)[0])
    if len(re.sub("[^A-Za-z0-9]", "", title)) < 3: return None
    if edition and edition.lower() in title.lower(): edition = None
    title = title[0].upper() + title[1:]
    name = f"{title}{', ' + edition.strip() if edition else ''} ({where})"
    specs = {"worksWith": where}
    if edition: specs["edition"] = edition.strip()
    if "کالکتور" in n: specs["edition"] = "Collector"
    return dict(name=name, brand=where, summary=f"Game for {where}.", specs=specs, wireless=False)


def convert(n, kind):
    if kind == "game": return game(n)
    head = n.split("مدل")[0]
    found = BRAND_RE.search(head) or BRAND_RE.search(n) if kind != "accessory" else BRAND_RE.search(head)
    brand = BRAND[found[1]] if found else next((b for b in LATIN_BRANDS if re.search(rf"\b{b}\b", n, re.I)), None)
    name = model(n)
    if kind == "laptop":  # the rest of the title is in the specs
        name = re.split(r"[- ](?:Core |i[3579]\b|Ryzen|Ultra [579]|R[579]\b|RTX|\d+GB)", name)[0]
    if brand: name = re.sub(rf"(^|(?<= )){re.escape(brand)}\b\s*", "", name, flags=re.I).strip()
    if len(re.sub("[^A-Za-z0-9]", "", name)) < 2 or not re.search("[A-Za-z]", name): return None
    specs, wireless = common_specs(n, kind)
    if kind == "accessory":
        thing = next(en for p, en in ACCESSORIES if re.search(p, n))
        if not thing: return None
        summary = thing[0].upper() + thing[1:] + (f" for {specs['worksWith']}" if "worksWith" in specs else "") + "."
        name = f"{name} {thing}"
    else:
        summary = describe(kind, n, specs, wireless)
    if kind == "console":
        extra = [("دسته اضافی", "extra controller"), ("پایه شارژ", "charging stand")]
        parts = [en for fa, en in extra if re.search("(به همراه|و).*" + fa, n)]
        games = first(r"(\d+) عدد بازی", n)
        if games: parts.append(f"{games} games")
        if parts:
            specs["inBox"] = "Console, " + ", ".join(parts)
            name += " + " + " + ".join(parts)
    if pack(n) and kind != "console": name += f" ({pack(n)}-pack)"
    return dict(name=(brand + " " if brand else "") + name[:70].strip(), brand=brand or "Other brands", summary=summary,
                specs=specs, wireless=wireless)


def main(folder):
    raw = read(folder)
    checked = json.load(open(HERE + "checked.json"))
    groups, seen, left_out = collections.defaultdict(list), set(), collections.Counter()
    for product in checked:
        now = raw.pop(product["id"][3:], None)
        if now:
            product["price"] = now["price"]
            product.pop("listPrice", None)
            if now["listPrice"]: product["listPrice"] = now["listPrice"]
        seen.add(product["name"].lower())
    for number, item in raw.items():
        kind = category(item["title"])
        if not kind:
            left_out["not gaming"] += 1
            continue
        made = convert(item["title"], kind)
        if not made:
            left_out["no readable model name"] += 1
            continue
        key = (made["name"] + (json.dumps(made["specs"]) if kind in ("laptop", "pc", "console") else "")).lower()
        if key in seen:
            left_out["listed twice"] += 1
            continue
        seen.add(key)
        product = dict(id=f"dk-{number}", name=made["name"], brand=made["brand"], category=kind, price=item["price"])
        if item["listPrice"]: product["listPrice"] = item["listPrice"]
        product["image"] = item["image"]
        if item["score"]: product["rating"] = {"score": item["score"]}
        product.update(wireless=made["wireless"], summary=made["summary"], specs=made["specs"])
        groups[kind].append(product)
    # Mix the categories, so the full list does not start with 200 mice.
    mixed = []
    for i in range(max(map(len, groups.values()))):
        mixed += [groups[k][i] for k in sorted(groups) if i < len(groups[k])]
    products = checked + mixed
    with open(HERE + "products.json", "w") as file:
        file.write("[\n" + ",\n".join(json.dumps(p, ensure_ascii=False, separators=(",", ":")) for p in products) + "\n]\n")
    print(len(products), "products", dict(collections.Counter(p["category"] for p in products)))
    print("left out:", dict(left_out))


if __name__ == "__main__":
    main(sys.argv[1])

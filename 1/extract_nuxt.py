
import re

# 读取保存的页面内容
with open("page_content.html", "r", encoding="utf-8") as f:
    content = f.read()

# 查找 __NUXT_DATA__
pattern = r'<script[^>]*id="__NUXT_DATA__"[^>]*>(.*?)</script>'
match = re.search(pattern, content, re.DOTALL)

if match:
    nuxt_data = match.group(1).strip()
    # 保存到文件
    with open("nuxt_data.json", "w", encoding="utf-8") as f:
        f.write(nuxt_data)
    print(f"保存了 {len(nuxt_data)} 字符到 nuxt_data.json")
    print("数据前 2000 字符:")
    print(nuxt_data[:2000])
else:
    print("未找到 __NUXT_DATA__")

# 查找可能的游戏数据 API 调用或其他相关 script
print("\n查找其他可能包含数据的 script 标签...")
scripts = re.findall(r'<script[^>]*>(.*?)</script>', content, re.DOTALL)
print(f"找到 {len(scripts)} 个 script 标签")

# 查找包含 JSON 的 script
for i, script in enumerate(scripts):
    if len(script) > 1000 and (
        'games' in script.lower() or 
        'metascore' in script.lower() or 
        ('title' in script and 'score' in script)
    ):
        print(f"\n找到可能包含数据的 script #{i}，长度 {len(script)}")
        with open(f"script_{i}.txt", "w", encoding="utf-8") as f:
            f.write(script)
        print(f"保存到 script_{i}.txt")
        break

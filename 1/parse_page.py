
import re
import json

# 读取保存的页面内容
with open("page_content.html", "r", encoding="utf-8") as f:
    content = f.read()

# 查找所有包含 JSON 数据的 script 标签
# 特别是查找 __NUXT_DATA__ 或其他可能包含游戏数据的部分
pattern = r'&lt;script[^&gt;]*id="__NUXT_DATA__"[^&gt;]*&gt;(.*?)&lt;/script&gt;'
match = re.search(pattern, content, re.DOTALL)

if match:
    try:
        nuxt_data = match.group(1).strip()
        print("找到 __NUXT_DATA__，尝试解析...")
        # 这是一个 Nuxt 数据结构，我们需要找到其中的游戏数据
        print("数据前500字符:")
        print(nuxt_data[:1000])
        
        # 尝试查找游戏列表相关的内容
        # 查找包含 "games" 或 "browse" 相关的数据
        games_pattern = r'"games":\s*(\[.*?\])'
        games_match = re.search(games_pattern, nuxt_data, re.DOTALL)
        if games_match:
            print("\n找到 games 数组!")
            games_json = games_match.group(1)
            games = json.loads(games_json)
            print(f"找到 {len(games)} 个游戏")
            for g in games[:20]:
                print(g)
                
    except Exception as e:
        print(f"解析错误: {e}")
else:
    print("未找到 __NUXT_DATA__")
    # 尝试其他方法，查找所有包含 score 或 game 的 JSON 对象
    print("\n尝试查找所有包含 game 的字符串...")
    game_strings = re.findall(r'"[^"]*game[^"]*"', content, re.IGNORECASE)
    print(f"找到 {len(game_strings)} 个包含 game 的字符串:")
    for s in game_strings[:20]:
        print(s)

# 尝试查找包含 metascore 的内容
print("\n查找 metascore 相关内容...")
metascore_matches = re.findall(r'["\']metascore["\'][^:]*:\s*(\d+)', content, re.IGNORECASE)
if metascore_matches:
    print(f"找到 {len(metascore_matches)} 个 metascore 值: {metascore_matches[:20]}")

# 尝试查找常见的游戏数据结构
print("\n尝试查找完整的游戏对象...")
# 查找可能包含 title 和 score 的对象
game_obj_pattern = r'\{[^{}]*"title"[^{}]*"score"[^{}]*\}'
game_objs = re.findall(game_obj_pattern, content, re.DOTALL)
print(f"找到 {len(game_objs)} 个可能的游戏对象")
for obj in game_objs[:10]:
    print(obj)

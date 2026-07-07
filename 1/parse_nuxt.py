
import json
import re

# 读取 nuxt 数据
with open("nuxt_data.json", "r", encoding="utf-8") as f:
    nuxt_raw = f.read()

# 这是一个特殊的 Nuxt 序列化格式，需要先处理一下
# 基本格式是一个数组，其中元素可能是引用索引（数字）
# 我们需要解析它

# 先尝试找到实际的游戏数据部分
# 查找 loadPage:finder:games: 相关的部分
print("查找游戏数据...")

# 在 nuxt 数据中查找游戏相关的内容
# 搜索可能包含游戏标题和分数的部分
# 查找所有看起来像分数的数字（两位数或三位数 1-100）
score_pattern = r'(\b[1-9][0-9]\b|\b100\b)'
scores = re.findall(score_pattern, nuxt_raw)
print(f"找到 {len(scores)} 个可能的分数")

# 查找所有看起来像标题的字符串（引号中的内容，不是太长也不是太短）
title_pattern = r'"([^"]{3,100})"'
titles = re.findall(title_pattern, nuxt_raw)
print(f"找到 {len(titles)} 个可能的标题")

# 现在让我们尝试解析 Nuxt 的数据结构
# 这是一个递归引用的结构

def parse_nuxt_data(raw_data):
    """尝试解析 Nuxt 序列化数据"""
    # 首先，尝试解析为 JSON
    try:
        data = json.loads(raw_data)
        return data
    except:
        pass
    
    # 如果直接解析不行，尝试清理数据
    # 这里我们简单搜索游戏相关的字符串
    return None

# 尝试直接搜索游戏数据
print("\n搜索包含游戏和分数的模式...")
# 查找类似于 "title":"...","score":99 这样的模式
game_pattern = r'"title"\s*:\s*"([^"]{3,100})"[^}]*"metascore"\s*:\s*(\d+)'
game_matches = re.findall(game_pattern, nuxt_raw, re.DOTALL)

if game_matches:
    print(f"找到 {len(game_matches)} 个游戏!")
    for title, score in game_matches:
        print(f"  {title}: {score}")
else:
    print("未找到标准模式，尝试其他方法...")
    
    # 尝试查找 title 和 score 成对出现的地方
    # 先查找所有 title 出现的位置
    title_positions = [m.start() for m in re.finditer(r'"title"', nuxt_raw)]
    score_positions = [m.start() for m in re.finditer(r'"(?:meta)?score"', nuxt_raw)]
    
    print(f"找到 {len(title_positions)} 个 title 位置，{len(score_positions)} 个 score 位置")
    
    # 尝试在附近寻找标题和分数
    games = []
    
    # 查看 nuxt 数据中与 browse game 相关的部分
    print("\n查找 browse-game 相关数据...")
    browse_index = nuxt_raw.find("browse-game")
    if browse_index != -1:
        # 查看附近的内容
        snippet = nuxt_raw[max(0, browse_index - 500):min(len(nuxt_raw), browse_index + 10000)]
        print(f"browse-game 附近内容 (前500后10000):")
        with open("browse_snippet.txt", "w", encoding="utf-8") as f:
            f.write(snippet)
        print("已保存到 browse_snippet.txt")
        
        # 在这个片段中查找游戏数据
        # 查找所有引号中的字符串
        strings = re.findall(r'"([^"]+)"', snippet)
        print(f"\n在片段中找到 {len(strings)} 个字符串，前30个:")
        for s in strings[:30]:
            print(f"  {s}")
        
        # 尝试查找数字和字符串的组合
        print("\n查找可能的游戏列表...")
        # 查找数组结构
        arrays = re.findall(r'\[(?:\s*\[.*?\]\s*,?)*\]', snippet, re.DOTALL)
        print(f"找到 {len(arrays)} 个数组结构")
        for i, arr in enumerate(arrays[:3]):
            print(f"\n数组 {i}:")
            print(arr[:500])

# 让我们尝试另一种方法：直接使用 Playwright 再次访问页面，但这次等待更长时间并查找正确的元素
print("\n\n现在让我们直接使用 Playwright 查找正确的元素选择器...")

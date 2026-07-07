
import csv
import random
import time
import re
from playwright.sync_api import sync_playwright

def main():
    print("启动浏览器...")
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=False)
        context = browser.new_context(
            user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        )
        page = context.new_page()
        
        url = "https://www.metacritic.com/browse/games/score/metascore/all/all/filtered"
        print(f"正在访问: {url}")
        
        page.goto(url, wait_until="domcontentloaded", timeout=120000)
        
        print("等待页面完全加载...")
        time.sleep(10)
        
        print("开始滚动页面加载更多内容...")
        for i in range(10):  # 滚动更多次以加载更多游戏
            print(f"滚动第 {i+1} 次...")
            page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
            wait_time = random.uniform(2, 4)
            time.sleep(wait_time)
        
        print("\n开始提取游戏数据...")
        
        games = []
        
        # 查找所有包含评分的元素
        score_elements = page.query_selector_all(".c-siteReviewScore, [class*='score-badge']")
        print(f"找到 {len(score_elements)} 个评分元素")
        
        # 对于每个评分元素，向上查找父元素，查找标题
        for score_elem in score_elements:
            try:
                # 获取评分文本
                score_text = score_elem.inner_text().strip()
                if score_text.isdigit():
                    score = int(score_text)
                    if 1 <= score <= 100:
                        # 现在向上查找包含标题的父元素
                        parent = score_elem
                        found_title = None
                        # 向上遍历多层
                        for _ in range(10):
                            parent = parent.query_selector("xpath=..")
                            if not parent:
                                break
                            # 尝试各种可能的标题选择器
                            title_selectors = [
                                "h1", "h2", "h3", "h4", 
                                "a", 
                                "[class*='title']", 
                                ".text-sm", ".text-base", 
                                ".line-clamp-2"
                            ]
                            for sel in title_selectors:
                                title_elems = parent.query_selector_all(sel)
                                for title_elem in title_elems:
                                    try:
                                        title = title_elem.inner_text().strip()
                                        if (title and 
                                            len(title) > 2 and 
                                            len(title) < 100 and 
                                            not title.isdigit() and
                                            not any(c in title for c in ['\n', '\t'])):
                                            # 清理标题，移除前面的数字序号
                                            # 移除像 "1. " 或 "2." 这样的前缀
                                            title = re.sub(r'^\d+\.\s*', '', title)
                                            found_title = title
                                            break
                                    except:
                                        continue
                                if found_title:
                                    break
                            if found_title:
                                break
                        
                        if found_title:
                            # 添加到游戏列表
                            games.append({"title": found_title, "score": score})
                            if len(games) % 20 == 0:
                                print(f"已提取 {len(games)} 个游戏...")
            except Exception as e:
                continue
        
        # 去重
        seen_titles = set()
        unique_games = []
        for game in games:
            if game["title"] not in seen_titles:
                seen_titles.add(game["title"])
                unique_games.append(game)
        
        # 按分数降序排序
        unique_games.sort(key=lambda x: x["score"], reverse=True)
        
        # 保存到 CSV
        csv_filename = "metacritic_scores.csv"
        with open(csv_filename, "w", newline="", encoding="utf-8") as csvfile:
            fieldnames = ["title", "score"]
            writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
            writer.writeheader()
            for game in unique_games:
                writer.writerow(game)
        
        print(f"\n抓取完成！共找到 {len(unique_games)} 个游戏。")
        print(f"数据已保存到 {csv_filename}")
        
        if unique_games:
            print("\n=== 前 20 名最高评分游戏 ===")
            for idx, game in enumerate(unique_games[:20], 1):
                print(f"{idx}. {game['title']} - {game['score']}")
        else:
            # 如果没找到，尝试另一种方法
            print("\n未找到游戏，尝试备用方法...")
            all_elements = page.query_selector_all("*")
            print(f"检查 {len(all_elements)} 个元素...")
            
            games_fallback = []
            for elem in all_elements:
                try:
                    text = elem.inner_text().strip()
                    lines = [l.strip() for l in text.split('\n') if l.strip()]
                    scores_in_text = []
                    titles_in_text = []
                    for line in lines:
                        if line.isdigit():
                            s = int(line)
                            if 1 <= s <= 100:
                                scores_in_text.append(s)
                        else:
                            if len(line) > 2 and len(line) < 100:
                                # 清理标题
                                line = re.sub(r'^\d+\.\s*', '', line)
                                titles_in_text.append(line)
                    
                    if scores_in_text and titles_in_text:
                        games_fallback.append({
                            "title": titles_in_text[0],
                            "score": scores_in_text[0]
                        })
                except:
                    continue
            
            seen_titles_fb = set()
            unique_games_fb = []
            for game in games_fallback:
                if game["title"] not in seen_titles_fb:
                    seen_titles_fb.add(game["title"])
                    unique_games_fb.append(game)
            
            unique_games_fb.sort(key=lambda x: x["score"], reverse=True)
            
            with open(csv_filename, "w", newline="", encoding="utf-8") as csvfile:
                fieldnames = ["title", "score"]
                writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
                writer.writeheader()
                for game in unique_games_fb:
                    writer.writerow(game)
            
            print(f"\n备用方法找到 {len(unique_games_fb)} 个游戏。")
            if unique_games_fb:
                print("\n=== 前 20 名最高评分游戏 ===")
                for idx, game in enumerate(unique_games_fb[:20], 1):
                    print(f"{idx}. {game['title']} - {game['score']}")
        
        browser.close()

if __name__ == "__main__":
    main()

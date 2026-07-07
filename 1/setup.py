
import subprocess
import sys

print("正在安装 Playwright...")
subprocess.run([sys.executable, "-m", "pip", "install", "playwright"])
subprocess.run([sys.executable, "-m", "playwright", "install", "chromium"])
print("安装完成！")

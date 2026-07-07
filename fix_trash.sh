#!/bin/bash
# 最终方案：用 ntfs-3g 读写挂载后删除空的 .Trashes

# 自动检测设备
DEVICE=$(diskutil list | grep "TOSHIBA" | grep -o 'disk[0-9]s[0-9]' | head -1)
MOUNT_POINT=$(mount | grep "$DEVICE" | awk '{print $3}' | head -1)

echo "设备: /dev/$DEVICE"
echo "挂载点: $MOUNT_POINT"

if [ -z "$DEVICE" ] || [ -z "$MOUNT_POINT" ]; then
    echo "找不到硬盘，请确认已连接"
    exit 1
fi

echo ""
echo "=== 第1步: 卸载（不用 diskutil，避免弹出硬盘）==="
sudo umount "$MOUNT_POINT" 2>/dev/null
sleep 1

echo ""
echo "=== 第2步: 用 ntfs-3g 读写挂载 ==="
sudo /opt/homebrew/bin/ntfs-3g "/dev/$DEVICE" "$MOUNT_POINT" -o allow_other

if [ $? -ne 0 ]; then
    echo "挂载失败，恢复中..."
    diskutil mount "$DEVICE" 2>/dev/null
    exit 1
fi

echo ""
echo "=== 第3步: 删除 .Trashes ==="
sudo rm -rf "$MOUNT_POINT/.Trashes" && echo "删除成功！" || echo "删除失败"

echo ""
echo "=== 第4步: 恢复默认挂载 ==="
sudo umount "$MOUNT_POINT" 2>/dev/null
sleep 1
diskutil mount "$DEVICE" 2>/dev/null

# 重启 Finder
killall Finder 2>/dev/null
killall Dock 2>/dev/null

echo ""
echo "=== 完成 ==="
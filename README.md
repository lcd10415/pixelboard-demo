# PixelBoard Demo · 投影控制客户演示

浏览器可运行的 PixelBoard 能力演示（无需 ESP32 硬件）：

- 预置特效实时预览
- 随手画（画笔 / 图片上传）
- 手机视频上传 → 采样投影预览

## 在线演示

https://lcd10415.github.io/pixelboard-demo/

## 本地运行

```bash
python3 server.py
# 打开 http://127.0.0.1:8765/
```

## 说明

基于开源项目 [graiz/PixelBoard](https://github.com/graiz/PixelBoard)（MIT）抽取 Web 交互，并增加浏览器端特效模拟，便于向客户演示「素材 / 涂鸦 / 视频上传」形态。正式产品需对接自有投影硬件与 WiFi 协议。

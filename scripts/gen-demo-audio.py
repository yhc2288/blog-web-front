"""生成前端演示用音频（柔和正弦琶音，无版权顾虑），输出到 public/audio。"""
import math
import os
import struct
import wave

RATE = 16000


def tone(freqs, seconds, path, volume=0.22):
    frames = bytearray()
    total = int(RATE * seconds)
    for i in range(total):
        t = i / RATE
        # 每 0.5 秒切换一个音，形成简单琶音
        step = int(t / 0.5) % len(freqs)
        freq = freqs[step]
        # 包络：每个音 0.5s 内淡入淡出，整首淡入淡出
        local = (t % 0.5) / 0.5
        env = min(1.0, local / 0.08, (1 - local) / 0.12) if local < 1 else 0
        fade = min(1.0, t / 0.6, (seconds - t) / 0.8)
        sample = math.sin(2 * math.pi * freq * t) * volume * max(0.0, env) * max(0.0, fade)
        frames += struct.pack('<h', int(sample * 32767))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(bytes(frames))
    print(path, os.path.getsize(path), 'bytes')


base = os.path.join('public', 'audio')
tone([523.25, 659.25, 783.99, 659.25], 8, os.path.join(base, 'nova-demo.wav'))
tone([392.00, 440.00, 523.25, 440.00], 8, os.path.join(base, 'nova-night.wav'))

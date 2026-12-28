"""本地动作验收专用。采样时复制当前像素，异步压缩，避免 PNG 编码阻塞下一帧。"""

FRAME_PNG_PROBE = """
window.__qaTakeFrame = canvas => new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
window.__qaFinishFrames = async record => {
  const ready = {};
  for (const [name, pending] of Object.entries(record.pictures)) {
    const blob = await pending;
    if (!blob || blob.type !== 'image/png') throw new Error('无法读取动画画面 ' + name);
    ready[name] = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }
  return {...record, pictures:ready};
};
"""

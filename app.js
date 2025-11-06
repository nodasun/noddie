// グローバル変数
let bgImage = null;
let logoImage = null;
let currentTemplate = 'bottom-left';

// DOM要素の取得
const canvas = document.getElementById('thumbnailCanvas');
const ctx = canvas.getContext('2d');
const bgImageInput = document.getElementById('bgImage');
const logoImageInput = document.getElementById('logoImage');
const titleInput = document.getElementById('titleInput');
const fontSizeInput = document.getElementById('fontSize');
const fontSizeValue = document.getElementById('fontSizeValue');
const textColorInput = document.getElementById('textColor');
const strokeColorInput = document.getElementById('strokeColor');
const logoSizeInput = document.getElementById('logoSize');
const logoSizeValue = document.getElementById('logoSizeValue');
const generateBtn = document.getElementById('generateBtn');
const downloadBtn = document.getElementById('downloadBtn');
const bgImagePreview = document.getElementById('bgImagePreview');
const logoImagePreview = document.getElementById('logoImagePreview');

// タブ切り替え機能
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        // すべてのタブボタンとコンテンツから active/hidden を削除
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));

        // クリックされたタブをアクティブに
        btn.classList.add('active');
        const tabName = btn.getAttribute('data-tab');
        document.getElementById(`${tabName}-tab`).classList.remove('hidden');
    });
});

// 背景画像のアップロード
bgImageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                bgImage = img;
                bgImagePreview.textContent = `✓ ${file.name}`;
                drawCanvas();
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }
});

// ロゴ画像のアップロード
logoImageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                logoImage = img;
                logoImagePreview.textContent = `✓ ${file.name}`;
                drawCanvas();
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }
});

// フォントサイズのスライダー
fontSizeInput.addEventListener('input', (e) => {
    fontSizeValue.textContent = `${e.target.value}px`;
});

// ロゴサイズのスライダー
logoSizeInput.addEventListener('input', (e) => {
    logoSizeValue.textContent = `${e.target.value}px`;
});

// テンプレートの選択
document.querySelectorAll('.template-card').forEach(card => {
    card.addEventListener('click', () => {
        document.querySelectorAll('.template-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        currentTemplate = card.getAttribute('data-template');
        drawCanvas();
    });
});

// キャンバスに描画する関数
function drawCanvas() {
    // キャンバスをクリア
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 背景色（画像がない場合）
    ctx.fillStyle = '#e0e0e0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 背景画像を描画
    if (bgImage) {
        drawBackgroundImage();
    }

    // タイトルを描画
    const title = titleInput.value;
    if (title) {
        drawTitle(title);
    }

    // ロゴを描画
    if (logoImage) {
        drawLogo();
    }
}

// 背景画像を描画（アスペクト比を維持してカバー）
function drawBackgroundImage() {
    const canvasAspect = canvas.width / canvas.height;
    const imageAspect = bgImage.width / bgImage.height;

    let drawWidth, drawHeight, offsetX, offsetY;

    if (imageAspect > canvasAspect) {
        // 画像が横長
        drawHeight = canvas.height;
        drawWidth = bgImage.width * (canvas.height / bgImage.height);
        offsetX = (canvas.width - drawWidth) / 2;
        offsetY = 0;
    } else {
        // 画像が縦長
        drawWidth = canvas.width;
        drawHeight = bgImage.height * (canvas.width / bgImage.width);
        offsetX = 0;
        offsetY = (canvas.height - drawHeight) / 2;
    }

    ctx.drawImage(bgImage, offsetX, offsetY, drawWidth, drawHeight);

    // 暗めのオーバーレイを追加（テキストを読みやすくする）
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// タイトルを描画
function drawTitle(title) {
    const fontSize = parseInt(fontSizeInput.value);
    const textColor = textColorInput.value;
    const strokeColor = strokeColorInput.value;

    ctx.font = `bold ${fontSize}px Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // テキストの位置を計算
    let x, y;
    const padding = 60;

    switch (currentTemplate) {
        case 'bottom-left':
            ctx.textAlign = 'left';
            x = padding;
            y = canvas.height - padding - fontSize / 2;
            break;
        case 'bottom-center':
            x = canvas.width / 2;
            y = canvas.height - padding - fontSize / 2;
            break;
        case 'center':
            x = canvas.width / 2;
            y = canvas.height / 2;
            break;
        case 'top-right':
            ctx.textAlign = 'right';
            x = canvas.width - padding;
            y = padding + fontSize / 2;
            break;
        default:
            x = canvas.width / 2;
            y = canvas.height / 2;
    }

    // テキストを複数行に分割（長い場合）
    const maxWidth = canvas.width - padding * 2;
    const lines = wrapText(ctx, title, maxWidth);
    const lineHeight = fontSize * 1.2;
    const totalHeight = lines.length * lineHeight;

    // 開始位置を調整（複数行の場合）
    let startY = y - (totalHeight - lineHeight) / 2;

    // 各行を描画
    lines.forEach((line, index) => {
        const currentY = startY + index * lineHeight;

        // 縁取り（影効果）
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = fontSize / 10;
        ctx.lineJoin = 'round';
        ctx.strokeText(line, x, currentY);

        // テキスト本体
        ctx.fillStyle = textColor;
        ctx.fillText(line, x, currentY);
    });
}

// テキストを複数行に分割
function wrapText(context, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = words[0];

    for (let i = 1; i < words.length; i++) {
        const word = words[i];
        const width = context.measureText(currentLine + ' ' + word).width;
        if (width < maxWidth) {
            currentLine += ' ' + word;
        } else {
            lines.push(currentLine);
            currentLine = word;
        }
    }
    lines.push(currentLine);
    return lines;
}

// ロゴを描画
function drawLogo() {
    const logoSize = parseInt(logoSizeInput.value);
    const padding = 40;

    // ロゴの位置（右上固定）
    const x = canvas.width - logoSize - padding;
    const y = padding;

    // アスペクト比を維持してロゴを描画
    const logoAspect = logoImage.width / logoImage.height;
    let drawWidth, drawHeight;

    if (logoAspect > 1) {
        // 横長のロゴ
        drawWidth = logoSize;
        drawHeight = logoSize / logoAspect;
    } else {
        // 縦長のロゴ
        drawHeight = logoSize;
        drawWidth = logoSize * logoAspect;
    }

    ctx.drawImage(logoImage, x, y, drawWidth, drawHeight);
}

// サムネイルを生成
generateBtn.addEventListener('click', () => {
    drawCanvas();
    downloadBtn.disabled = false;
});

// サムネイルをダウンロード
downloadBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'youtube-thumbnail.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
});

// リアルタイムプレビュー
titleInput.addEventListener('input', drawCanvas);
fontSizeInput.addEventListener('input', drawCanvas);
textColorInput.addEventListener('input', drawCanvas);
strokeColorInput.addEventListener('input', drawCanvas);
logoSizeInput.addEventListener('input', drawCanvas);

// 初期描画
drawCanvas();

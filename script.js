// 手牌の状態管理
let selectedTiles = Array(14).fill(null);
let currentSlotIndex = 0;

// 牌のデータ構造
const tileData = {
    'm1': { type: 'm', number: 1, name: '一萬' },
    'm2': { type: 'm', number: 2, name: '二萬' },
    'm3': { type: 'm', number: 3, name: '三萬' },
    'm4': { type: 'm', number: 4, name: '四萬' },
    'm5': { type: 'm', number: 5, name: '五萬' },
    'm6': { type: 'm', number: 6, name: '六萬' },
    'm7': { type: 'm', number: 7, name: '七萬' },
    'm8': { type: 'm', number: 8, name: '八萬' },
    'm9': { type: 'm', number: 9, name: '九萬' },
    'p1': { type: 'p', number: 1, name: '一筒' },
    'p2': { type: 'p', number: 2, name: '二筒' },
    'p3': { type: 'p', number: 3, name: '三筒' },
    'p4': { type: 'p', number: 4, name: '四筒' },
    'p5': { type: 'p', number: 5, name: '五筒' },
    'p6': { type: 'p', number: 6, name: '六筒' },
    'p7': { type: 'p', number: 7, name: '七筒' },
    'p8': { type: 'p', number: 8, name: '八筒' },
    'p9': { type: 'p', number: 9, name: '九筒' },
    's1': { type: 's', number: 1, name: '一索' },
    's2': { type: 's', number: 2, name: '二索' },
    's3': { type: 's', number: 3, name: '三索' },
    's4': { type: 's', number: 4, name: '四索' },
    's5': { type: 's', number: 5, name: '五索' },
    's6': { type: 's', number: 6, name: '六索' },
    's7': { type: 's', number: 7, name: '七索' },
    's8': { type: 's', number: 8, name: '八索' },
    's9': { type: 's', number: 9, name: '九索' },
    'z1': { type: 'z', number: 1, name: '東' },
    'z2': { type: 'z', number: 2, name: '南' },
    'z3': { type: 'z', number: 3, name: '西' },
    'z4': { type: 'z', number: 4, name: '北' },
    'z5': { type: 'z', number: 5, name: '白' },
    'z6': { type: 'z', number: 6, name: '發' },
    'z7': { type: 'z', number: 7, name: '中' }
};

// 牌の表示テキスト（Unicode麻雀牌文字）
const tileDisplay = {
    'm1': '🀇', 'm2': '🀈', 'm3': '🀉', 'm4': '🀊', 'm5': '🀋',
    'm6': '🀌', 'm7': '🀍', 'm8': '🀎', 'm9': '🀏',
    'p1': '🀐', 'p2': '🀑', 'p3': '🀒', 'p4': '🀓', 'p5': '🀔',
    'p6': '🀕', 'p7': '🀖', 'p8': '🀗', 'p9': '🀘',
    's1': '🀙', 's2': '🀚', 's3': '🀛', 's4': '🀜', 's5': '🀝',
    's6': '🀞', 's7': '🀟', 's8': '🀠', 's9': '🀡',
    'z1': '🀀', 'z2': '🀁', 'z3': '🀂', 'z4': '🀃',
    'z5': '🀄', 'z6': '🀅', 'z7': '🀆'
};

// 初期化
document.addEventListener('DOMContentLoaded', () => {
    initializeTileSelection();
    initializeOptions();
    updateCalculation();
});

// 牌選択の初期化
function initializeTileSelection() {
    // 牌パレットのクリックイベント
    document.querySelectorAll('.tile').forEach(tile => {
        tile.addEventListener('click', () => {
            const tileId = tile.getAttribute('data-tile');
            selectTile(tileId);
        });
    });
    
    // スロットのクリックイベント（削除用）
    document.querySelectorAll('.tile-slot').forEach((slot, index) => {
        slot.addEventListener('click', () => {
            if (selectedTiles[index]) {
                selectedTiles[index] = null;
                updateSlotDisplay();
                updateCalculation();
            }
        });
    });
    
    // クリアボタン
    document.getElementById('clear-tiles').addEventListener('click', () => {
        selectedTiles = Array(14).fill(null);
        currentSlotIndex = 0;
        updateSlotDisplay();
        updateCalculation();
    });
}

// 牌を選択
function selectTile(tileId) {
    // 空いている最初のスロットを見つける
    const emptyIndex = selectedTiles.findIndex(tile => tile === null);
    if (emptyIndex !== -1) {
        selectedTiles[emptyIndex] = tileId;
        updateSlotDisplay();
        updateCalculation();
    }
}

// スロット表示を更新
function updateSlotDisplay() {
    document.querySelectorAll('.tile-slot').forEach((slot, index) => {
        const tileId = selectedTiles[index];
        if (tileId) {
            slot.textContent = tileDisplay[tileId];
            slot.classList.add('filled');
            slot.setAttribute('data-tile', tileId);
        } else {
            slot.textContent = '';
            slot.classList.remove('filled');
            slot.removeAttribute('data-tile');
        }
    });
}

// オプションの初期化
function initializeOptions() {
    document.querySelectorAll('input, select').forEach(element => {
        element.addEventListener('change', updateCalculation);
    });
}

// 手牌を数値配列に変換
function convertTilesToCounts(tiles) {
    const counts = {
        m: Array(9).fill(0),
        p: Array(9).fill(0),
        s: Array(9).fill(0),
        z: Array(7).fill(0)
    };
    
    tiles.forEach(tileId => {
        if (tileId && tileData[tileId]) {
            const tile = tileData[tileId];
            counts[tile.type][tile.number - 1]++;
        }
    });
    
    return counts;
}

// アガリ形の判定（簡易版）
function checkAgari(tiles) {
    const validTiles = tiles.filter(t => t !== null);
    if (validTiles.length !== 14) {
        return { valid: false, error: `手牌が14枚ではありません（現在${validTiles.length}枚）` };
    }
    
    // validTilesを使うように修正
    const counts = convertTilesToCounts(validTiles);
    
    // 基本的なアガリ形チェック（簡易版）
    // 実際の実装では、より複雑な判定が必要
    let totalCount = 0;
    for (let type of ['m', 'p', 's', 'z']) {
        totalCount += counts[type].reduce((a, b) => a + b, 0);
    }
    
    // 14枚であればアガリ形として扱う（簡易版）
    if (totalCount === 14) {
        return { valid: true };
    }
    
    // 枚数が合わない場合でも、14枚選ばれていれば計算を実行
    if (validTiles.length === 14) {
        return { valid: true };
    }
    
    return { valid: false, error: '手牌の枚数が正しくありません' };
}

// 符の計算
function calculateFu(tiles, agariType, riichi) {
    let fu = 0;
    
    // 基本符
    if (agariType === 'tsumo') {
        fu += 20;
    } else {
        fu += 30;
    }
    
    const counts = convertTilesToCounts(tiles);
    
    // 刻子・槓子の符
    for (let type of ['m', 'p', 's', 'z']) {
        for (let i = 0; i < counts[type].length; i++) {
            const count = counts[type][i];
            if (count === 3) {
                // 刻子
                if (type === 'z' || i === 0 || i === 8) {
                    fu += 8; // 中張刻子
                } else {
                    fu += 4; // 幺九刻子
                }
            } else if (count === 4) {
                // 槓子
                if (type === 'z' || i === 0 || i === 8) {
                    fu += 32; // 中張槓子
                } else {
                    fu += 16; // 幺九槓子
                }
            }
        }
    }
    
    // 雀頭の符（役牌）
    // 簡易版：字牌の対子は2符
    for (let i = 0; i < counts.z.length; i++) {
        if (counts.z[i] === 2) {
            fu += 2;
        }
    }
    
    // 待ちの符（簡易版）
    // 実際の実装では、待ちの種類を判定する必要がある
    
    // 符の切り上げ（10の位に切り上げ）
    fu = Math.ceil(fu / 10) * 10;
    
    return fu;
}

// 翻の計算（基本的な役の判定）
function calculateHan(tiles, riichi, doraCount, agariType, roundWind, seatWind, ippatsu, rinshan, haitei, isMenzen) {
    let han = 0;
    const yaku = [];
    
    const counts = convertTilesToCounts(tiles);
    
    // リーチ（面前のみ）
    if (riichi && isMenzen) {
        han += 1;
        yaku.push({ name: '立直', han: 1 });
    }
    
    // 一発（面前のみ）
    if (ippatsu && riichi && isMenzen) {
        han += 1;
        yaku.push({ name: '一発', han: 1 });
    }
    
    // 嶺上開花
    if (rinshan) {
        han += 1;
        yaku.push({ name: '嶺上開花', han: 1 });
    }
    
    // 海底 / 河底
    if (haitei) {
        han += 1;
        yaku.push({ name: '海底摸月 / 河底撈魚', han: 1 });
    }
    
    // 門前清自摸和（ツモの場合のみ、ロンや嶺上開花の場合は除く、面前のみ）
    if (agariType === 'tsumo' && !rinshan && isMenzen) {
        han += 1;
        yaku.push({ name: '門前清自摸和', han: 1 });
    }
    
    // 断幺九
    let hasYaoJiu = false;
    for (let type of ['m', 'p', 's']) {
        if (counts[type][0] > 0 || counts[type][8] > 0) {
            hasYaoJiu = true;
            break;
        }
    }
    if (!hasYaoJiu && counts.z.reduce((a, b) => a + b, 0) === 0) {
        han += 1;
        yaku.push({ name: '断幺九', han: 1 });
    }
    
    // 平和（簡易判定）
    // 実際の実装では、より詳細な判定が必要
    
    // 一盃口（イーペーコー）- 面前のみ
    let ipekoCount = 0;
    if (isMenzen) {
        for (let type of ['m', 'p', 's']) {
            for (let i = 0; i <= 6; i++) {
                if (counts[type][i] >= 2 && counts[type][i+1] >= 2 && counts[type][i+2] >= 2) {
                    ipekoCount++;
                }
            }
        }
        if (ipekoCount >= 1) {
            han += 1;
            yaku.push({ name: '一盃口', han: 1 });
        }
    }
    
    // 刻子の数をカウント
    let kotsuCount = 0;
    for (let type of ['m', 'p', 's', 'z']) {
        for (let i = 0; i < counts[type].length; i++) {
            if (counts[type][i] >= 3) {
                kotsuCount++;
            }
        }
    }
    
    // 対々和
    if (kotsuCount >= 4) {
        han += 2;
        yaku.push({ name: '対々和', han: 2 });
    }
    
    // 三暗刻
    if (kotsuCount >= 3) {
        han += 2;
        yaku.push({ name: '三暗刻', han: 2 });
    }
    
    // 三色同順（サンショクドウジュン）- 面前2翻、鳴き1翻
    let sanshoku = false;
    for (let i = 0; i <= 6; i++) {
        if (counts.m[i] >= 1 && counts.m[i+1] >= 1 && counts.m[i+2] >= 1 &&
            counts.p[i] >= 1 && counts.p[i+1] >= 1 && counts.p[i+2] >= 1 &&
            counts.s[i] >= 1 && counts.s[i+1] >= 1 && counts.s[i+2] >= 1) {
            sanshoku = true;
            break;
        }
    }
    if (sanshoku) {
        const sanshokuHan = isMenzen ? 2 : 1;
        han += sanshokuHan;
        yaku.push({ name: '三色同順', han: sanshokuHan });
    }
    
    // 三色同刻（サンショクドウコク）
    let sanshokuKoku = false;
    for (let i = 0; i <= 8; i++) {
        if (counts.m[i] >= 3 && counts.p[i] >= 3 && counts.s[i] >= 3) {
            sanshokuKoku = true;
            break;
        }
    }
    if (sanshokuKoku) {
        han += 2;
        yaku.push({ name: '三色同刻', han: 2 });
    }
    
    // 一気通貫（イッキツーカン）- 面前2翻、鳴き1翻
    let ittsu = false;
    for (let type of ['m', 'p', 's']) {
        if (counts[type][0] >= 1 && counts[type][1] >= 1 && counts[type][2] >= 1 &&
            counts[type][3] >= 1 && counts[type][4] >= 1 && counts[type][5] >= 1 &&
            counts[type][6] >= 1 && counts[type][7] >= 1 && counts[type][8] >= 1) {
            ittsu = true;
            break;
        }
    }
    if (ittsu) {
        const ittsuHan = isMenzen ? 2 : 1;
        han += ittsuHan;
        yaku.push({ name: '一気通貫', han: ittsuHan });
    }
    
    // 全帯公（チャンタ）
    let chanta = true;
    let hasShuntsu = false;
    for (let type of ['m', 'p', 's']) {
        for (let i = 1; i <= 7; i++) {
            if (counts[type][i] >= 1 && counts[type][i+1] >= 1 && counts[type][i+2] >= 1) {
                hasShuntsu = true;
                chanta = false;
                break;
            }
        }
        if (!chanta) break;
    }
    if (chanta && hasZi) {
        // 全ての面子が幺九牌を含む（簡易判定）
        let allYaoJiu = true;
        for (let type of ['m', 'p', 's']) {
            if (counts[type][1] > 0 || counts[type][2] > 0 || counts[type][3] > 0 ||
                counts[type][4] > 0 || counts[type][5] > 0 || counts[type][6] > 0 || counts[type][7] > 0) {
                allYaoJiu = false;
                break;
            }
        }
        if (allYaoJiu && hasZi) {
            const chantaHan = isMenzen ? 2 : 1;
            han += chantaHan;
            yaku.push({ name: '全帯公', han: chantaHan });
        }
    }
    
    // 三槓子（サンカンツ）
    let kantsuCount = 0;
    for (let type of ['m', 'p', 's', 'z']) {
        for (let i = 0; i < counts[type].length; i++) {
            if (counts[type][i] >= 4) {
                kantsuCount++;
            }
        }
    }
    if (kantsuCount >= 3) {
        han += 2;
        yaku.push({ name: '三槓子', han: 2 });
    }
    
    // 混老頭（ホンロートウ）
    let honroto = true;
    let hasKotsu = false;
    for (let type of ['m', 'p', 's', 'z']) {
        for (let i = 0; i < counts[type].length; i++) {
            if (type !== 'z' && i !== 0 && i !== 8) {
                if (counts[type][i] > 0) {
                    honroto = false;
                    break;
                }
            }
            if (counts[type][i] >= 3) {
                hasKotsu = true;
            }
        }
        if (!honroto) break;
    }
    if (honroto && hasKotsu && hasZi) {
        han += 2;
        yaku.push({ name: '混老頭', han: 2 });
    }
    
    // 七対子（チートイツ）
    let toitsuCount = 0;
    for (let type of ['m', 'p', 's', 'z']) {
        for (let i = 0; i < counts[type].length; i++) {
            if (counts[type][i] === 2) {
                toitsuCount++;
            }
        }
    }
    if (toitsuCount === 7) {
        han += 2;
        yaku.push({ name: '七対子', han: 2 });
    }
    
    // 混一色（簡易判定）- 面前3翻、鳴き2翻
    let hasMan = counts.m.reduce((a, b) => a + b, 0) > 0;
    let hasPin = counts.p.reduce((a, b) => a + b, 0) > 0;
    let hasSou = counts.s.reduce((a, b) => a + b, 0) > 0;
    let hasZi = counts.z.reduce((a, b) => a + b, 0) > 0;
    
    let suitCount = (hasMan ? 1 : 0) + (hasPin ? 1 : 0) + (hasSou ? 1 : 0);
    if (suitCount === 1 && hasZi) {
        const honitsuHan = isMenzen ? 3 : 2;
        han += honitsuHan;
        yaku.push({ name: '混一色', han: honitsuHan });
    }
    
    // 二盃口（リャンペーコー）- 面前のみ
    if (isMenzen && ipekoCount >= 2) {
        han += 3;
        yaku.push({ name: '二盃口', han: 3 });
    }
    
    // 純全帯公（ジュンチャン）- 面前3翻、鳴き2翻
    if (chanta && !hasZi) {
        const junchanHan = isMenzen ? 3 : 2;
        han += junchanHan;
        yaku.push({ name: '純全帯公', han: junchanHan });
    }
    
    // 小三元（ショーサンゲン）
    let shosangen = 0;
    let shosangenPair = false;
    if (counts.z[4] >= 3) shosangen++;
    else if (counts.z[4] === 2) shosangenPair = true;
    if (counts.z[5] >= 3) shosangen++;
    else if (counts.z[5] === 2) shosangenPair = true;
    if (counts.z[6] >= 3) shosangen++;
    else if (counts.z[6] === 2) shosangenPair = true;
    if (shosangen === 2 && shosangenPair) {
        han += 2;
        yaku.push({ name: '小三元', han: 2 });
    }
    
    // 清一色
    if (suitCount === 1 && !hasZi) {
        han += 6;
        yaku.push({ name: '清一色', han: 6 });
    }
    
    // 四暗刻（スーアンコー）- 役満
    // 注: 四暗刻の場合は対々和と三暗刻も成立するが、役満の場合は他の役はカウントしない
    if (kotsuCount >= 4) {
        // 既に追加した対々和と三暗刻を削除
        for (let i = yaku.length - 1; i >= 0; i--) {
            if (yaku[i].name === '対々和' || yaku[i].name === '三暗刻') {
                han -= yaku[i].han;
                yaku.splice(i, 1);
            }
        }
        han += 13;
        yaku.push({ name: '四暗刻', han: 13 });
    }
    
    // 四喜和（スーシーホー）
    let suushiho = 0;
    let suushihoPair = false;
    for (let i = 0; i < 4; i++) {
        if (counts.z[i] >= 3) suushiho++;
        else if (counts.z[i] === 2) suushihoPair = true;
    }
    if (suushiho === 3 && suushihoPair) {
        han += 13;
        yaku.push({ name: '小四喜', han: 13 });
    } else if (suushiho === 4) {
        han += 13;
        yaku.push({ name: '大四喜', han: 13 });
    }
    
    // 清老頭（チンロートウ）
    if (honroto && !hasZi) {
        han += 13;
        yaku.push({ name: '清老頭', han: 13 });
    }
    
    // 国士無双（コクシムソウ）
    let kokushi = true;
    let kokushiCount = 0;
    for (let type of ['m', 'p', 's']) {
        if (counts[type][0] === 0 || counts[type][8] === 0) {
            kokushi = false;
            break;
        }
        if (counts[type][0] >= 1) kokushiCount++;
        if (counts[type][8] >= 1) kokushiCount++;
    }
    for (let i = 0; i < 7; i++) {
        if (counts.z[i] === 0) {
            kokushi = false;
            break;
        }
        if (counts.z[i] >= 1) kokushiCount++;
    }
    if (kokushi && kokushiCount === 13) {
        han += 13;
        yaku.push({ name: '国士無双', han: 13 });
    }
    
    // 四槓子（スーカンツ）
    if (kantsuCount >= 4) {
        han += 13;
        yaku.push({ name: '四槓子', han: 13 });
    }
    
    // 大三元（ダイサンゲン）
    if (counts.z[4] >= 3 && counts.z[5] >= 3 && counts.z[6] >= 3) {
        han += 13;
        yaku.push({ name: '大三元', han: 13 });
    }
    
    // 字一色（ツーイーソー）
    if (!hasMan && !hasPin && !hasSou && hasZi) {
        let allKotsu = true;
        for (let i = 0; i < counts.z.length; i++) {
            if (counts.z[i] > 0 && counts.z[i] < 2) {
                allKotsu = false;
                break;
            }
        }
        if (allKotsu) {
            han += 13;
            yaku.push({ name: '字一色', han: 13 });
        }
    }
    
    // 緑一色（リューイーソー）
    let ryuiso = true;
    let hasSouOnly = true;
    for (let type of ['m', 'p']) {
        if (counts[type].reduce((a, b) => a + b, 0) > 0) {
            ryuiso = false;
            break;
        }
    }
    if (ryuiso) {
        // 索子の2,3,4,6,8のみ
        if (counts.s[1] > 0 || counts.s[2] > 0 || counts.s[3] > 0 ||
            counts.s[5] > 0 || counts.s[7] > 0) {
            ryuiso = false;
        }
        if (counts.s[0] === 0 && counts.s[4] === 0 && counts.s[6] === 0 && counts.s[8] === 0) {
            ryuiso = false;
        }
        if (hasZi) {
            // 發のみ
            if (counts.z[5] === 0) {
                ryuiso = false;
            }
            for (let i = 0; i < counts.z.length; i++) {
                if (i !== 5 && counts.z[i] > 0) {
                    ryuiso = false;
                    break;
                }
            }
        }
    }
    if (ryuiso) {
        han += 13;
        yaku.push({ name: '緑一色', han: 13 });
    }
    
    // 役牌（場風・自風・三元牌）
    const windMap = { east: 1, south: 2, west: 3, north: 4 };
    const roundWindNum = windMap[roundWind];
    const seatWindNum = windMap[seatWind];
    
    // 場風の刻子
    if (counts.z[roundWindNum - 1] >= 3) {
        han += 1;
        const windNames = { east: '東', south: '南', west: '西', north: '北' };
        yaku.push({ name: `場風${windNames[roundWind]}`, han: 1 });
    }
    
    // 自風の刻子
    if (counts.z[seatWindNum - 1] >= 3) {
        han += 1;
        const windNames = { east: '東', south: '南', west: '西', north: '北' };
        yaku.push({ name: `自風${windNames[seatWind]}`, han: 1 });
    }
    
    // 三元牌の刻子
    if (counts.z[4] >= 3) { // 白
        han += 1;
        yaku.push({ name: '白', han: 1 });
    }
    if (counts.z[5] >= 3) { // 發
        han += 1;
        yaku.push({ name: '發', han: 1 });
    }
    if (counts.z[6] >= 3) { // 中
        han += 1;
        yaku.push({ name: '中', han: 1 });
    }
    
    // ドラ
    if (doraCount > 0) {
        han += doraCount;
        yaku.push({ name: `ドラ${doraCount}`, han: doraCount });
    }
    
    return { han, yaku };
}

// 点数の計算
function calculatePoints(fu, han, isParent, agariType) {
    if (han === 0) {
        return { basePoint: 0, totalPoint: 0 };
    }
    
    // 満貫以上の処理
    if (han >= 5) {
        let mangan = 0;
        if (han === 5) mangan = 1;
        else if (han === 6 || han === 7) mangan = 2; // 跳満
        else if (han === 8 || han === 9 || han === 10) mangan = 3; // 倍満
        else if (han === 11 || han === 12) mangan = 4; // 三倍満
        else mangan = 5; // 役満
        
        let basePoint = 0;
        if (mangan === 1) basePoint = 2000;
        else if (mangan === 2) basePoint = 3000;
        else if (mangan === 3) basePoint = 4000;
        else if (mangan === 4) basePoint = 6000;
        else basePoint = 8000;
        
        if (isParent) {
            if (agariType === 'tsumo') {
                // 親のツモ: 子3人からそれぞれ2倍ずつ
                return { basePoint, totalPoint: basePoint * 2 * 3 };
            } else {
                // 親のロン: 基本点×6
                return { basePoint, totalPoint: basePoint * 6 };
            }
        } else {
            if (agariType === 'tsumo') {
                // 子のツモ: 親から2倍、子2人から1倍ずつ
                return { basePoint, totalPoint: basePoint * 2 + basePoint * 1 * 2 };
            } else {
                // 子のロン: 基本点×4
                return { basePoint, totalPoint: basePoint * 4 };
            }
        }
    }
    
    // 通常の点数計算
    let basePoint = fu * Math.pow(2, 2 + han);
    
    // 基本点の上限
    if (basePoint > 2000) {
        basePoint = 2000;
    }
    
    let totalPoint = 0;
    if (isParent) {
        if (agariType === 'tsumo') {
            // 親のツモ: 子3人からそれぞれ2倍ずつ
            totalPoint = basePoint * 2 * 3;
        } else {
            // 親のロン: 基本点×6
            totalPoint = basePoint * 6;
        }
    } else {
        if (agariType === 'tsumo') {
            // 子のツモ: 親から2倍、子2人から1倍ずつ
            totalPoint = basePoint * 2 + basePoint * 1 * 2;
        } else {
            // 子のロン: 基本点×4
            totalPoint = basePoint * 4;
        }
    }
    
    // 100の位に切り上げ
    totalPoint = Math.ceil(totalPoint / 100) * 100;
    
    return { basePoint, totalPoint };
}

// 計算を更新
function updateCalculation() {
    const errorMessage = document.getElementById('error-message');
    const fuValue = document.getElementById('fu-value');
    const hanValue = document.getElementById('han-value');
    const basePoint = document.getElementById('base-point');
    const totalPoint = document.getElementById('total-point');
    const yakuList = document.getElementById('yaku-list');
    
    // エラーメッセージをクリア
    errorMessage.classList.remove('show');
    errorMessage.textContent = '';
    
    // アガリ形のチェック
    const validTiles = selectedTiles.filter(t => t !== null);
    const agariCheck = checkAgari(selectedTiles);
    if (!agariCheck.valid) {
        errorMessage.textContent = agariCheck.error;
        errorMessage.classList.add('show');
        fuValue.textContent = '-';
        hanValue.textContent = '-';
        basePoint.textContent = '-';
        totalPoint.textContent = '-';
        yakuList.innerHTML = '';
        return;
    }
    
    // オプション取得
    const isParent = document.querySelector('input[name="player-type"]:checked').value === 'parent';
    const riichi = document.getElementById('riichi').checked;
    const doraCount = parseInt(document.getElementById('dora-count').value);
    const agariType = document.querySelector('input[name="agari-type"]:checked').value;
    const roundWind = document.getElementById('round-wind').value;
    const seatWind = document.getElementById('seat-wind').value;
    const ippatsu = document.getElementById('ippatsu').checked;
    const rinshan = document.getElementById('rinshan').checked;
    const haitei = document.getElementById('haitei').checked;
    const honba = parseInt(document.getElementById('honba').value);
    const isMenzen = document.querySelector('input[name="menzen-type"]:checked').value === 'menzen';
    
    // 符と翻の計算（nullを除外した配列を使用）
    const fu = calculateFu(validTiles, agariType, riichi);
    const { han, yaku } = calculateHan(validTiles, riichi, doraCount, agariType, roundWind, seatWind, ippatsu, rinshan, haitei, isMenzen);
    
    // 点数の計算
    const { basePoint: basePointValue, totalPoint: points } = calculatePoints(fu, han, isParent, agariType);
    
    // 積棒の加算（1本場につき300点）
    const honbaBonus = honba * 300;
    const totalWithHonba = points + honbaBonus;
    
    // 結果表示
    fuValue.textContent = fu;
    hanValue.textContent = han;
    basePoint.textContent = basePointValue.toLocaleString();
    if (honbaBonus > 0) {
        totalPoint.textContent = `${points.toLocaleString()} (+${honbaBonus.toLocaleString()}) = ${totalWithHonba.toLocaleString()}`;
    } else {
        totalPoint.textContent = totalWithHonba.toLocaleString();
    }
    
    // 役の表示
    if (yaku.length > 0) {
        yakuList.innerHTML = '<h3>役</h3>' + yaku.map(y => 
            `<div class="yaku-item">${y.name} (${y.han}翻)</div>`
        ).join('');
    } else {
        yakuList.innerHTML = '';
    }
}


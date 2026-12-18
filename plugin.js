// ==========================================
// パチンコ全能プラグイン V29 (ランキング称号・プロフィール完全対応版)
// ==========================================

Object.defineProperty(Math, 'random', {
    value: Math.random.bind(Math),
    writable: false,
    configurable: false
});

const firebaseConfig = window.HallShared.firebaseConfig;

// 👇 🌟 加入呢個 JST 強制轉換函數 🌟 👇
function getJSTDate() {
    const now = new Date();
    // 將本地時間轉為 UTC，再加 9 個鐘 (36,000,000 毫秒) 變為日本時間
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    return new Date(utc + (3600000 * 9));
}
// 👆 🌟 加入完畢 🌟 👆

const ADSTERRA_DIRECT_LINK = "https://www.effectivecpmnetwork.com/sczzxy44h?key=37be73e9e8ae708b133564c039a61e63";

window.latest_payout_for_share = 0;
window.latest_rush_for_share = 0;
window.globalUsersData = {};
window.currentOpenProfileUid = null;

// 🌟 保留極少量機台專用 Modal Layout CSS 🌟
const pluginModalStyle = document.createElement('style');
pluginModalStyle.innerHTML = `
    @media screen and (max-width: 768px) {
        #plugin-ui-container { position: relative !important; top: 0 !important; right: 0 !important; align-items: center !important; width: 100% !important; margin-bottom: 20px !important; flex-direction: column !important; }
        #plugin-ui-container > div { width: 90% !important; max-width: none !important; }
    }
    .profile-modal-overlay { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.8); z-index: 10000; justify-content: center; align-items: center; animation: fadeIn 0.2s; }
    .profile-card { background: #111; border: 2px solid #444; border-radius: 12px; padding: 25px; width: 90%; max-width: 400px; text-align: center; position: relative; box-shadow: 0 0 20px rgba(0,0,0,0.8); border-top: 5px solid #ff1744; max-height: 85vh; overflow-y: auto; margin: auto; }
    .close-btn { position: absolute; top: 10px; right: 15px; cursor: pointer; color: #888; background: none; border: none; font-size: 1.2em; font-weight: bold; }
    .prog-container { margin-top: 15px; text-align: left; }
    .prog-label { font-size: 0.85em; color: #aaa; display: flex; justify-content: space-between; margin-bottom: 5px; }
    .prog-bar-bg { background: #222; border-radius: 10px; height: 10px; width: 100%; overflow: hidden; border: 1px solid #333; }
    .prog-bar-fill { height: 100%; transition: width 0.3s ease-out; }
    .fill-hell { background: #ff1744; box-shadow: 0 0 5px #ff1744; }
    .fill-run { background: #ff9100; box-shadow: 0 0 5px #ff9100; }
    .fill-ichi { background: #ffea00; box-shadow: 0 0 5px #ffea00; }
    .badge-container { display: flex; flex-wrap: wrap; gap: 5px; justify-content: center; margin-top: 20px; }
    .badge { padding: 4px 8px; border-radius: 4px; font-size: 0.75em; font-weight: bold; border: 1px solid #444; background: #222; color: #666; }
    .badge.active { background: #1a1a1a; border-color: #ffd700; color: #ffd700; box-shadow: 0 0 5px rgba(255, 215, 0, 0.3); }
    .clickable-name { cursor: pointer; border-bottom: 1px dashed #555; padding-bottom: 2px; transition: 0.2s; }
    // ... 原本嘅 modal css ...
    .clickable-name:hover { filter: brightness(1.3); }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    
    /* 👇 🌟 替換成呢段：排行榜稱號完美防爆版面 CSS 🌟 👇 */
    table.data-lamp td {
        height: 45px !important; 
        vertical-align: middle;
    }
    table.data-lamp td:nth-child(2) {
        max-width: 150px;
        white-space: nowrap;
        text-align: center;
    }

    /* 🌟 天上天下 (終極)：zoom 縮細 0.35 倍，字體反向放大 2.8 倍 🌟 */
    table.data-lamp td:nth-child(2) .effect-legend {
        zoom: 0.35; 
        display: inline-block;
        font-size: 2.8em !important; /* 👈 補償縮放，令字體回復正常 */
    }
    
    /* 🌟 天上天下 (普通)：zoom 縮細 0.55 倍，字體反向放大 1.8 倍 🌟 */
    table.data-lamp td:nth-child(2) .effect-supreme {
        zoom: 0.55; 
        display: inline-block;
        font-size: 1.8em !important; /* 👈 補償縮放 */
    }

    /* 🌟 其他機種傳說稱號：zoom 縮細 0.75 倍，字體反向放大 1.35 倍 🌟 */
    table.data-lamp td:nth-child(2) .effect-ghoul-legend,
    table.data-lamp td:nth-child(2) .effect-bl-legend,
    table.data-lamp td:nth-child(2) .effect-lycoris-legend,
    table.data-lamp td:nth-child(2) .effect-mushoku-legend,
    table.data-lamp td:nth-child(2) .effect-sao-hero,
    table.data-lamp td:nth-child(2) .effect-sao-staycool,
    table.data-lamp td:nth-child(2) .effect-egoist,
    table.data-lamp td:nth-child(2) .effect-ghoul-flower {
        zoom: 0.75;
        display: inline-block;
        font-size: 1.35em !important; /* 👈 補償縮放 */
    }

    /* 🌟 防止多重稱號疊加時比例相乘 🌟 */
    table.data-lamp td:nth-child(2) [class^="effect-"] [class^="effect-"],
    table.data-lamp td:nth-child(2) [class*=" effect-"] [class*=" effect-"],
    table.data-lamp td:nth-child(2) [class^="effect-"] [class*=" effect-"],
    table.data-lamp td:nth-child(2) [class*=" effect-"] [class^="effect-"] {
        zoom: 1 !important;
        font-size: 1em !important; /* 👈 防止內部字體被二次放大 */
    }

    /* 🌟 專門收服 エゴイスト 嘅 LUCK 碎片畫布 (用你覺得最順眼嘅 0.80) 🌟 */
    table.data-lamp td:nth-child(2) .effect-egoist::after {
        transform: translate(-50%, -50%) scale(0.80) !important;
    }
    /* 👆 🌟 替換完畢 🌟 👆 */
`;
document.head.appendChild(pluginModalStyle);

// 🌟 全局獲取玩家名稱與稱號 HTML (包含點擊事件)
window.getPluginPlayerNameHtml = function (userObj, isRank1, uid = null, disableClick = false) {
    const titles = window.globalUsersData || {};
    const equippedTitle = uid && titles[uid] ? titles[uid].equipped_title : "auto";
    const titleSource = uid && titles[uid];
    const titleUserObj = titleSource ? {
        ...userObj,
        title_sao_hero: !!titleSource.title_sao_hero,
        title_sao_staycool: !!titleSource.title_sao_staycool
    } : userObj;
    return window.HallShared.getTitleHtml(titleUserObj, {
        isRank1,
        uid,
        disableClick,
        equippedTitle,
        onClickName: 'window.showPluginProfile'
    });
};

window.showPluginProfile = function (uid) {
    window.currentOpenProfileUid = uid;
    if (!window.globalUsersData || !window.globalUsersData[uid]) return;

    let u = window.globalUsersData[uid];
    let topUid = null;
    let richArr = Object.keys(window.globalUsersData)
        .map(k => ({ uid: k, balance: window.globalUsersData[k].balance || 0 }))
        .filter(u => u.balance >= 0)
        .sort((a, b) => b.balance - a.balance);
    if (richArr.length > 0) topUid = richArr[0].uid;

    let mockUserObj = {
        name: u.username, balance: u.balance, has_completed: u.has_completed,
        title_hell: u.title_hell, title_godpull: u.title_godpull,
        title_runthrough: u.title_runthrough, is_vip: u.is_vip,
        // 🌟 新增資料對接
        title_bl_legend: u.title_bl_legend, title_ghoul_legend: u.title_ghoul_legend,title_ghoul_charge: u.title_ghoul_charge,
        title_lycoris_legend: u.title_lycoris_legend, title_mushoku_legend: u.title_mushoku_legend, title_egoist: u.title_egoist,
        title_sao_hero: u.title_sao_hero, title_sao_staycool: u.title_sao_staycool,
        equipped_title: u.equipped_title,
        isSelf: firebase.auth().currentUser && firebase.auth().currentUser.uid === uid
    };

    let nameHtml = window.getPluginPlayerNameHtml(mockUserObj, topUid === uid, uid, true);
    let nameEl = document.getElementById('p-modal-name');
    if (nameEl.innerHTML !== nameHtml) nameEl.innerHTML = nameHtml;

    let balText = Math.round(u.balance || 0).toLocaleString();
    let balEl = document.getElementById('p-modal-balance');
    if (balEl.innerText !== balText) balEl.innerText = balText;

    let hC = u.single_hell_count || 0; let rC = u.runthrough_count || 0;
    let hText = `${hC} / 10`; let hTextEl = document.getElementById('p-modal-hell-text');
    if (hTextEl.innerText !== hText) hTextEl.innerText = hText;
    let hFill = `${Math.min((hC / 10) * 100, 100)}%`; let hFillEl = document.getElementById('p-modal-hell-fill');
    if (hFillEl.style.width !== hFill) hFillEl.style.width = hFill;

    let rText = `${rC} / 7`; let rTextEl = document.getElementById('p-modal-run-text');
    if (rTextEl.innerText !== rText) rTextEl.innerText = rText;
    let rFill = `${Math.min((rC / 7) * 100, 100)}%`; let rFillEl = document.getElementById('p-modal-run-fill');
    if (rFillEl.style.width !== rFill) rFillEl.style.width = rFill;

    let bHtml = '';
    bHtml += `<div class="badge ${u.has_completed ? 'active' : ''}">🌈 コンプリート</div>`;
    bHtml += `<div class="badge ${u.balance <= -10000000 ? 'active' : ''}">💀 破産王</div>`;
    bHtml += `<div class="badge ${u.title_godpull ? 'active' : ''}">✨ 神の引き</div>`;
    bHtml += `<div class="badge ${u.title_hell ? 'active' : ''}">怨 単発地獄</div>`;
    bHtml += `<div class="badge ${u.title_runthrough ? 'active' : ''}">⚡ 駆け抜け王</div>`;
    if (u.is_vip) bHtml += `<div class="badge active" style="border-color: #00e5ff; color: #00e5ff; box-shadow: 0 0 8px #00e5ff;">💎 VIP スポンサー</div>`;
    
    // 🌟 新增機種傳說徽章
    if (u.title_bl_legend) bHtml += `<div class="badge active" style="border-color: #00e5ff; color: #00e5ff;">⚽ 俺、はストライカーだ！</div>`;
    if (u.title_egoist) bHtml += `<div class="badge active" style="border-color: #4B8BF5; color: #4B8BF5;">🧩 エゴイスト</div>`;
    if (u.title_ghoul_legend) bHtml += `<div class="badge active" style="border-color: #ff1744; color: #ff1744;">🩸 僕は、喰種だ</div>`;
    if (u.title_ghoul_charge) bHtml += `<div class="badge active" style="border-color: #fff; color: #ff1744; text-shadow: 0 0 5px rgba(255,0,0,0.5);">🥀 何もできないのは…</div>`;
    if (u.title_lycoris_legend) bHtml += `<div class="badge active" style="border-color: #ff5252; color: #ff5252;">💩 ホットでプレミアムうんこ</div>`;
    if (u.title_mushoku_legend) bHtml += `<div class="badge active" style="border-color: #4fc3f7; color: #4fc3f7;">🪄 ロキシーのパンツ御神体</div>`;
    if (u.title_sao_hero) bHtml += `<div class="badge active" style="border-color: #00e5ff; color: #00e5ff;">🌹 ぼくの英雄</div>`;
    if (u.title_sao_staycool) bHtml += `<div class="badge active" style="border-color: #7c4dff; color: #b388ff;">⚔️ STAY COOL</div>`;

    let badgesEl = document.getElementById('p-modal-badges');
    if (badgesEl.innerHTML !== bHtml) badgesEl.innerHTML = bHtml;
    document.getElementById('plugin-profile-modal').style.display = 'flex';

    let selectorEl = document.getElementById('p-modal-title-selector');
    if (firebase.auth().currentUser && firebase.auth().currentUser.uid === uid) {
        let eq = u.equipped_title || "auto";
        let renderKey = `${eq}-${u.has_completed}-${u.title_godpull}-${u.title_runthrough}-${u.title_hell}-${u.is_vip}-${u.title_bl_legend}-${u.title_egoist}-${u.title_ghoul_legend}-${u.title_lycoris_legend}-${u.title_mushoku_legend}-${u.title_sao_hero}-${u.title_sao_staycool}`;

        if (selectorEl.getAttribute('data-render-key') !== renderKey) {
            let isAuto = eq === "auto"; let isNone = eq === "none"; let isCustom = !isAuto && !isNone;
            let isTop = (topUid === uid);

            selectorEl.innerHTML = `
                <div style="margin-top: 15px; text-align: left; background: #222; padding: 12px; border-radius: 8px; border: 1px solid #444;">
                    <label style="color: #00e5ff; font-size: 0.9em; font-weight: bold; display: block; border-bottom: 1px solid #444; padding-bottom: 5px; margin-bottom: 8px;">🏆 称号表示カスタム</label>
                    <div style="font-size: 0.9em; line-height: 1.8; color: #eee;">
                        <label><input type="radio" name="title_mode" value="auto" ${isAuto ? 'checked' : ''} onchange="window.toggleTitleChecks(this.value)"> 自動 (全て表示)</label><br>
                        <label><input type="radio" name="title_mode" value="none" ${isNone ? 'checked' : ''} onchange="window.toggleTitleChecks(this.value)"> 🚫 非表示</label><br>
                        <label><input type="radio" name="title_mode" value="custom" ${isCustom ? 'checked' : ''} onchange="window.toggleTitleChecks(this.value)"> 🔧 カスタム (複数選択可)</label><br>
                        
                        <div id="custom-title-list" style="margin-left: 25px; margin-top: 5px; padding: 5px 0; border-left: 2px solid #555; padding-left: 10px; ${isCustom ? 'display:block;' : 'display:none;'}">
                            ${isTop && u.has_completed ? `<label><input type="checkbox" class="t-check" value="legend" ${eq.includes('legend') ? 'checked' : ''}> 天上天下</label><br>` : ''}
                            ${u.has_completed ? `<label><input type="checkbox" class="t-check" value="supreme" ${eq.includes('supreme') ? 'checked' : ''}> コンプリート</label><br>` : ''}
                            ${u.title_godpull ? `<label><input type="checkbox" class="t-check" value="godpull" ${eq.includes('godpull') ? 'checked' : ''}> 神の引き</label><br>` : ''}
                            ${u.title_runthrough ? `<label><input type="checkbox" class="t-check" value="runthrough" ${eq.includes('runthrough') ? 'checked' : ''}> 駆け抜け王</label><br>` : ''}
                            ${u.title_hell ? `<label><input type="checkbox" class="t-check" value="hell" ${eq.includes('hell') ? 'checked' : ''}> 単発地獄</label><br>` : ''}
                            ${u.is_vip ? `<label><input type="checkbox" class="t-check" value="ichigeki" ${eq.includes('ichigeki') ? 'checked' : ''}> 💎 VIP 特権 (紫電)</label><br>` : ''}
                            <!-- 🌟 新增機種稱號裝備選項 -->
                            ${u.title_bl_legend ? `<label><input type="checkbox" class="t-check" value="bl_legend" ${eq.includes('bl_legend') ? 'checked' : ''}> ⚽ 俺、はストライカーだ！</label><br>` : ''}
                            ${u.title_egoist ? `<label><input type="checkbox" class="t-check" value="egoist" ${eq.includes('egoist') ? 'checked' : ''}> 🧩 エゴイスト</label><br>` : ''}
                            ${u.title_ghoul_legend ? `<label><input type="checkbox" class="t-check" value="ghoul_legend" ${eq.includes('ghoul_legend') ? 'checked' : ''}> 🩸 僕は、喰種だ</label><br>` : ''}
                            ${u.title_ghoul_charge ? `<label><input type="checkbox" class="t-check" value="ghoul_charge" ${eq.includes('ghoul_charge') ? 'checked' : ''}> 🥀 何もできないのは、もう嫌なんだ</label><br>` : ''}
                            ${u.title_lycoris_legend ? `<label><input type="checkbox" class="t-check" value="lycoris_legend" ${eq.includes('lycoris_legend') ? 'checked' : ''}> 💩 プレミアムうんこ</label><br>` : ''}
                            ${u.title_mushoku_legend ? `<label><input type="checkbox" class="t-check" value="mushoku_legend" ${eq.includes('mushoku_legend') ? 'checked' : ''}> 🪄 ロキシーのパンツ</label><br>` : ''}
                            ${u.title_sao_hero ? `<label><input type="checkbox" class="t-check" value="sao_hero" ${eq.includes('sao_hero') ? 'checked' : ''}> 🌹 ぼくの英雄</label><br>` : ''}
                            ${u.title_sao_staycool ? `<label><input type="checkbox" class="t-check" value="sao_staycool" ${eq.includes('sao_staycool') ? 'checked' : ''}> ⚔️ STAY COOL</label><br>` : ''}
                        </div>
                    </div>
                    <button onclick="window.saveTitleSettings('${uid}')" style="margin-top: 12px; width: 100%; padding: 8px; background: #00e5ff; color: #000; border: none; border-radius: 4px; font-weight: bold; cursor: pointer;">💾 設定を保存</button>
                </div>`;
            selectorEl.setAttribute('data-render-key', renderKey);
        }
    } else {
        selectorEl.innerHTML = "";
        selectorEl.removeAttribute('data-render-key');
    }
};

const originalAlert = window.alert;
window.alert = function (msg) {
    let text = typeof msg === 'string' ? msg : msg;
    text = text.replace(/歡迎返嚟/g, "おかえりなさい")
        .replace(/登入成功/g, "ログイン成功")
        .replace(/登出/g, "ログアウト")
        .replace(/溫馨提示/g, "お知らせ")
        .replace(/你今日嘅 5000 轉限額已經打爆咗/g, "本日の上限に達しました")
        .replace(/請獲得出玉後再分享/g, "出玉を獲得してからポストしてください");
    originalAlert(text);
};

const dict = {
    "柏青哥模擬器": "パチンコシミュレーター", "返回主頁": "ホールに戻る", "當前轉數": "現在回転数",
    "現在回轉數": "現在回転数", "回轉": "回転", "本次出玉": "獲得出玉", "本次總出玉": "総獲得出玉",
    "累積出玉": "累計出玉", "最終出玉": "最終出玉", "本次連莊": "連チャン数", "連莊數": "連チャン",
    "連莊数": "連チャン", "總連莊數": "総連チャン数", "前次": "前回", "當選回轉數": "初当り回転",
    "當選回轉数": "初当り回転", "獲得出玉": "獲得出玉", "- 無紀錄 -": "- 履歴なし -",
    "DATA LAMP (最近10次)": "データランプ (直近10回)", "(最近10次)": "(直近10回)", "最近10次": "直近10回",
    "紀錄重置": "リセット", "遊戲紀錄已重置。": "プレイ履歴をリセットしました。", "繼續打玉": "プレイ続行",
    "開始魔法": "遊技開始", "開始冒險": "遊技開始", "發進 (PLAY)": "遊技開始",
    "LINK START": "遊技開始", "等待中...": "待機中...", "播放專屬音效": "専用BGM再生",
    "請稍候": "お待ちください", "正在播放": "再生中", "開始打玉": "遊技開始", "含初當": "初当たり含む", "遊戲開始": "遊技開始"
};

function translateDOM() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while (node = walker.nextNode()) {
        let text = node.nodeValue;
        let originalText = text;
        for (let [zh, ja] of Object.entries(dict)) {
            if (text.includes(zh)) text = text.replace(new RegExp(zh, 'g'), ja);
        }
        if (text !== originalText) node.nodeValue = text;
    }
    const btnPlay = document.getElementById("btn-play");
    if (btnPlay && !btnPlay.disabled && btnPlay.innerText.includes("▶️")) btnPlay.innerText = "▶️ 遊技開始";
}

document.addEventListener("DOMContentLoaded", () => {
    const btnReset = document.getElementById("btn-reset");
    if (btnReset) btnReset.remove();
    translateDOM();

    const scriptApp = document.createElement('script');
    scriptApp.src = "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js";
    document.head.appendChild(scriptApp);

    scriptApp.onload = () => {
        const scriptAuth = document.createElement('script');
        scriptAuth.src = "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js";
        document.head.appendChild(scriptAuth);

        scriptAuth.onload = () => {
            const scriptDb = document.createElement('script');
            scriptDb.src = "https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js";
            document.head.appendChild(scriptDb);
            scriptDb.onload = () => { initPlugin(); };
        };
    };

    function initPlugin() {
        if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
        const auth = firebase.auth();
        const db = firebase.database();

        auth.onAuthStateChanged((user) => {
            if (!user) { window.location.href = "login.html"; return; }
            const uid = user.uid;

            const userRef = db.ref('users/' + uid);

            userRef.get().then((snapshot) => {
                if (!snapshot.exists()) { auth.signOut(); window.location.href = "login.html"; return; }
                let userData = snapshot.val();
                let currentUserName = userData.username || "Guest";
                const todayStr = getJSTDate().toDateString();

                if (userData.last_date !== todayStr) {
                    userData.daily_spins = 0;
                    userData.daily_profit = 0;
                    userData.max_allowed_spins = 4000;
                    userData.last_date = todayStr;
                    userRef.update({ daily_spins: 0, daily_profit: 0, max_allowed_spins: 4000, last_date: todayStr });
                }

                if (!userData.max_allowed_spins) {
                    userData.max_allowed_spins = 4000;
                    userRef.update({ max_allowed_spins: 4000 });
                }

                runMachineLogic(db, auth, uid, currentUserName, userRef, userData);
            });
        });
    }

    function runMachineLogic(db, auth, uid, currentUserName, userRef, userData) {
        // ==========================================
        // 💎 VIP 贊助者特權處理 & 廣告載入邏輯
        // ==========================================
        if (userData.is_vip) {
            // 1. VIP 物理消滅所有可能殘留嘅廣告區塊
            const adContainer = document.querySelector('div[style*="position: fixed; bottom: 0"]');
            if (adContainer) adContainer.remove(); 
            
            // 2. 解除 5000 轉限制，變成無限轉
            userData.max_allowed_spins = 999999999;
            
            // (因為係 VIP，所以完全唔會執行下面 else 嘅載入廣告邏輯)
        } else {
            // ==========================================
            // 📺 非 VIP 用戶：載入廣告 (Social Bar + 置底 Banner)
            // ==========================================
            
            // 1. 載入 Social Bar
            if (!document.getElementById('adsterra-social-bar')) {
                var socialScript = document.createElement('script');
                socialScript.type = 'text/javascript';
                socialScript.id = 'adsterra-social-bar';
                socialScript.src = 'https://pl30889981.profitableratecpmnetwork.com/98/a0/4d/98a04d1830666a6d0a70a7f326135330.js'; 
                document.body.appendChild(socialScript);
            }

            // 2. 載入置底 Banner
            if (!document.getElementById('adsterra-sticky-banner')) {
                var bannerContainer = document.createElement('div');
                bannerContainer.id = 'adsterra-sticky-banner';
                bannerContainer.style.cssText = "position: fixed; bottom: 0; left: 0; width: 100%; background-color: rgba(0,0,0,0.8); display: flex; justify-content: center; align-items: center; z-index: 9999; height: 50px;";
                
                window.atOptions = {
                    'key' : 'ead8f1e5fdd30faaed33da77b3333cf4',
                    'format' : 'iframe',
                    'height' : 50,
                    'width' : 320,
                    'params' : {}
                };
                
                var bannerScript = document.createElement('script');
                bannerScript.type = 'text/javascript';
                // 已經換咗做最新 AI 引擎嘅 src
                bannerScript.src = 'https://bicea.org/22/ead8f1e5fdd30faaed33da77b3333cf4';
                
                bannerContainer.appendChild(bannerScript);
                document.body.appendChild(bannerContainer);
            }
        }

        const exchangeRate = 3.57;
        let currentWallet = userData.balance;

        let currentMaxHamari = 0;
        db.ref('server_records/max_hamari').once('value', (snap) => {
            if (snap.exists()) {
                currentMaxHamari = parseInt(snap.val().spins) || 0;
            }
        });

        // 注入 Profile Modal HTML
        const modalHtml = document.createElement('div');
        modalHtml.id = 'plugin-profile-modal';
        modalHtml.className = 'profile-modal-overlay';
        modalHtml.onclick = function (e) { if (e.target === this) { this.style.display = 'none'; window.currentOpenProfileUid = null; } };
        modalHtml.innerHTML = `
            <div class="profile-card">
                <button class="close-btn" onclick="document.getElementById('plugin-profile-modal').style.display='none'; window.currentOpenProfileUid=null;">✖</button>
                <h3>プレイヤー情報</h3>
                <div id="p-modal-name" style="font-size: 1.5em; margin: 15px 0; color: #fff;">名前</div>
                <div style="font-size: 1.2em; color: #00e5ff; font-weight: bold; margin-bottom: 10px;"><span id="p-modal-balance">0</span> 円</div>
                <div class="prog-container"><div class="prog-label"><span>💀 単発地獄 (10回連続)</span><span id="p-modal-hell-text">0 / 10</span></div><div class="prog-bar-bg"><div id="p-modal-hell-fill" class="prog-bar-fill fill-hell" style="width: 0%;"></div></div></div>
                <div class="prog-container"><div class="prog-label"><span>⚡ 駆け抜け王 (7回連続)</span><span id="p-modal-run-text">0 / 7</span></div><div class="prog-bar-bg"><div id="p-modal-run-fill" class="prog-bar-fill fill-run" style="width: 0%;"></div></div></div>
                <div class="badge-container" id="p-modal-badges"></div>
                <div id="p-modal-title-selector"></div>
            </div>
        `;
        document.body.appendChild(modalHtml);

        const pluginUI = document.createElement("div");
        pluginUI.id = "plugin-ui-container";
        pluginUI.style.cssText = "position: fixed; top: 15px; right: 20px; display: flex; flex-direction: column; align-items: flex-end; z-index: 9999; gap: 10px;";

        pluginUI.innerHTML = `
            <a href="index.html" style="background-color: #222; color: white; text-decoration: none; padding: 10px 20px; border-radius: 8px; font-weight: bold; border: 1px solid #777; box-shadow: 0 0 10px rgba(0,0,0,0.5);">🏠 ホールに戻る</a>
            <div style="background: #111; border: 2px solid #ffca28; color: white; padding: 12px 20px; border-radius: 8px; font-weight: bold; box-shadow: 0 0 15px rgba(255, 202, 40, 0.4); text-align: center; min-width: 160px; max-width: 250px;">
                👤 <span id="ui-username" class="clickable-name" onpointerdown="window.showPluginProfile('${uid}')">読込中...</span><br>
                💰 所持金<br>
                <span id="global-wallet" style="font-size: 1.4em;">0</span> 円
                <hr style="border: 0; border-top: 1px solid #333; margin: 10px 0;">
                <div style="font-size: 0.9em; color: #fff;">本日の回転数: <br><span id="daily-spins-ui" style="color:#ffeb3b; font-size:1.2em;">${userData.daily_spins}</span> / <span id="max-spins-ui">${userData.max_allowed_spins}</span> 回転</div>
                <hr style="border: 0; border-top: 1px solid #333; margin: 10px 0;">
                <div style="font-size: 0.75em; color: #ff7b72; text-align: left; font-weight: normal; line-height: 1.4;">※免責事項：当サイトの「円」等は架空のものです。</div>
            </div>
        `;
        document.body.appendChild(pluginUI);

        const walletEl = document.getElementById("global-wallet");
        const dailySpinsEl = document.getElementById("daily-spins-ui");
        const maxSpinsEl = document.getElementById("max-spins-ui");

        function renderWallet() {
            walletEl.innerText = Math.round(currentWallet).toLocaleString();
            walletEl.style.color = currentWallet >= 0 ? "#00e676" : "#ff5252";
            dailySpinsEl.innerText = userData.daily_spins;

            if (userData.is_vip) {
                userData.max_allowed_spins = 999999999;
                maxSpinsEl.innerText = "∞ (VIP)";
            } else {
                maxSpinsEl.innerText = userData.max_allowed_spins;
            }
        }
        renderWallet();

        // 🌟 自動辨識現有機台字典 (唔洗逐個改舊 HTML) 🌟
        const existingMachines = {
            "bluelock": "P ブルーロック 399ver",
            "ghoul399": "P 東京喰種 399ver",
            "ghoul999": "P 東京喰種 999ver",
            "lycoris": "P リコリス・リコイル",
            "mushoku": "P 無職転生",
            "edens": "P EDENS ZERO",
            "eva": "P エヴァンゲリオン",
            "hokuto10": "P 北斗の拳10",
            "hokuto11": "P 北斗の拳11",
            "seed": "P ガンダムSEED",
            "slime": "P 転生したらスライムだった件",
            "takt": "P takt op.",
            "majo": "P 魔女と野獣",
            "unicorn": "P ガンダムユニコーン2",
            "ginpara": "P ギンギラパラダイス",
            "iseleve_gyakuten": "eいせれべ 逆転劇への道ver",
            "ise": "P いせれべ",
            "eighty": "P 86 -エイティシックス-",
            "madoka": "P まどか☆マギカ",
            "cafeterrace_heroine": "e女神のカフェテラス ヒロインsコレクション",
            "cafe": "P 女神のカフェテラス",
            "rezero": "P Re:ゼロから始める異世界生活",
            "rezero_onigakari2": "e Re:ゼロから始める異世界生活 鬼がかり2",
            "baki": "P バキ2",
            "gensan": "P 大工の源さん",
            "symphogear4": "eフィーバー戦姫絶唱シンフォギア4F",
            "azurlane2": "eアズールレーンTHE ANIMATION2",
            "accelworld": "eアクセル・ワールド",
            "garupan": "eガールズ＆パンツァー最終章",
            "garo13": "e牙狼13 ハガネを継ぐ者"
        };
        
        let pathName = window.location.pathname.toLowerCase();
        let matchedKey = Object.keys(existingMachines).find(key => pathName.includes(key));
        let originalTitle = document.title;
        
        // 🌟 優先次序：1. 新機 HTML meta標籤 -> 2. 舊機 URL 字典 -> 3. 原本 Title 兜底
        let machineName = document.querySelector('meta[name="machine-title"]')?.content 
            || (matchedKey ? existingMachines[matchedKey] : null)
            || originalTitle.replace(/【無料】/g, '').replace(/ \| パチンコシミュレーター/g, '').replace(/柏青哥模擬器 \(/g, '').replace('パチンコシミュレーター (', '').replace(/\)/g, '').trim() 
            || "Unknown";
            
        document.title = originalTitle.replace("柏青哥模擬器", "パチンコシミュレーター");

        let pageText = originalTitle + " " + document.body.innerText;
        let spinCost = 1000 / 17; 

        if (pageText.includes("東京喰種 999ver")) spinCost = 1000 / 32;
        else if (pageText.includes("実力至上主義")) spinCost = 1000 / 29;
        else if (pageText.includes("ソードアート・オンライン")) spinCost = 1000 / 20;
        else if (pageText.includes("タクトオーパス")) spinCost = 1000 / 41;
        else if (pageText.includes("魔女と野獣")) spinCost = 1000 / 28;
        else if (pageText.includes("ユニコーン2") && !pageText.includes("129Ver")) spinCost = 1000 / 30;
        else if (pageText.includes("ギンパラ")) spinCost = 1000 / 22;
        else if (pageText.includes("逆転劇への道")) spinCost = 1000 / 25;
        else if (pageText.includes("いせれべ")) spinCost = 1000 / 27;
        else if (pageText.includes("エイティシックス")) spinCost = 1000 / 20;
        else if (pageText.includes("まどか☆マギカ")) spinCost = 1000 / 20;
        else if (pageText.includes("ヒロインsコレクション")) spinCost = 1000 / 31;
        else if (pageText.includes("カフェテラス")) spinCost = 1000 / 27;
        else if (pageText.includes("Re:ゼロ") && pageText.includes("129")) spinCost = 1000 / 16;
        else if (pageText.includes("鬼がかり2")) spinCost = 1000 / 16;
        else if (pageText.includes("バキ2")) spinCost = 1000 / 16;
        else if (pageText.includes("大工の源さん")) spinCost = 1000 / 18;
        else if (pageText.includes("一騎当千")) spinCost = 1000 / 30;
        else if (pageText.includes("プリンセスプリンシパル")) spinCost = 1000 / 16;
        else if (pageText.includes("獣王")) spinCost = 1000 / 26;
        else if (pageText.includes("地獄少女")) spinCost = 1000 / 33;

        // 🌟 生成排行榜與實時數據同步 🌟
        let currentMachineRankings = [];
        let rightPanel = document.querySelector(".right-panel");
        if (rightPanel) {
            const rankingUI = document.createElement("div");
            rankingUI.className = "data-lamp-container";
            rankingUI.style.marginTop = "20px";
            rankingUI.innerHTML = `
                <h3 class="data-lamp-title" style="color: #ffeb3b; font-size: 1.1em;">🏆 歴代出玉ランキング<br><span style="font-size:0.7em; color:#fff;">(一撃一万発 OVER)</span></h3>
                <table class="data-lamp">
                    <thead><tr><th>順位</th><th>プレイヤー</th><th>出玉</th><th>日付</th></tr></thead>
                    <tbody id="machine-ranking-body"><tr><td colspan="4" class="empty-row">データ読込中...</td></tr></tbody>
                </table>
            `;
            rightPanel.appendChild(rankingUI);
        }

        function renderMachineRankings() {
            const tbody = document.getElementById("machine-ranking-body");
            if (!tbody) return;

            let topUid = null;
            let richArr = Object.keys(window.globalUsersData)
                .map(k => ({ uid: k, balance: window.globalUsersData[k].balance || 0 }))
                .filter(u => u.balance >= 0)
                .sort((a, b) => b.balance - a.balance);
            if (richArr.length > 0) topUid = richArr[0].uid;

            let currentUserObj = window.globalUsersData[uid];
            if (currentUserObj) {
                let mockSelf = {
                    name: currentUserObj.username, balance: currentUserObj.balance,
                    has_completed: currentUserObj.has_completed, title_hell: currentUserObj.title_hell,
                    title_godpull: currentUserObj.title_godpull, title_runthrough: currentUserObj.title_runthrough,
                    is_vip: currentUserObj.is_vip,
                    title_bl_legend: currentUserObj.title_bl_legend || false,
                    title_egoist: currentUserObj.title_egoist || false,
                    title_ghoul_legend: currentUserObj.title_ghoul_legend || false,
                    title_ghoul_charge: currentUserObj.title_ghoul_charge || false,
                    title_lycoris_legend: currentUserObj.title_lycoris_legend || false,
                    title_mushoku_legend: currentUserObj.title_mushoku_legend || false
                };
                let selfHtml = window.getPluginPlayerNameHtml(mockSelf, topUid === uid, uid, false);
                let uiUserEl = document.getElementById("ui-username");
                if (uiUserEl && uiUserEl.innerHTML !== selfHtml) {
                    uiUserEl.innerHTML = selfHtml;
                }
            }

            if (currentMachineRankings.length === 0) {
                if (tbody.innerHTML !== `<tr><td colspan="4" class="empty-row">一万発達成者なし</td></tr>`) {
                    tbody.innerHTML = `<tr><td colspan="4" class="empty-row">一万発達成者なし</td></tr>`;
                }
                return;
            }

            let rows = tbody.children;
            if (rows.length !== currentMachineRankings.length || (rows.length > 0 && rows[0].cells.length === 1)) {
                let html = "";
                currentMachineRankings.forEach(() => {
                    html += `<tr><td></td><td></td><td></td><td></td></tr>`;
                });
                tbody.innerHTML = html;
                rows = tbody.children;
            }

            currentMachineRankings.forEach((rec, idx) => {
                let rankText = (idx === 0) ? "🥇" : (idx === 1) ? "🥈" : (idx === 2) ? "🥉" : (idx + 1);

                let hitUid = (rec.uid && window.globalUsersData[rec.uid]) ? rec.uid : null;
                if (!hitUid) {
                    let bestBal = -Infinity;
                    for (let u in window.globalUsersData) {
                        if (window.globalUsersData[u].username === rec.user) {
                            let bal = window.globalUsersData[u].balance ?? 0;
                            if (bal > bestBal) {
                                bestBal = bal;
                                hitUid = u;
                            }
                        }
                    }
                }

                let hitUserObj = { name: rec.user, has_completed: false };
                if (hitUid && window.globalUsersData[hitUid]) {
                    let data = window.globalUsersData[hitUid];
                    hitUserObj = {
                        uid: hitUid, name: data.username, balance: data.balance || 0,
                        has_completed: data.has_completed || false, title_hell: data.title_hell || false,
                        title_godpull: data.title_godpull || false, title_runthrough: data.title_runthrough || false,
                        is_vip: data.is_vip || false,
                        title_bl_legend: data.title_bl_legend || false,
                        title_egoist: data.title_egoist || false,
                        title_ghoul_legend: data.title_ghoul_legend || false,
                        title_ghoul_charge: data.title_ghoul_charge || false,
                        title_lycoris_legend: data.title_lycoris_legend || false,
                        title_mushoku_legend: data.title_mushoku_legend || false,
                        title_sao_hero: data.title_sao_hero || false,
                        title_sao_staycool: data.title_sao_staycool || false,
                        isSelf: (auth.currentUser && auth.currentUser.uid === hitUid)
                    };
                }

                let nameHtml = window.getPluginPlayerNameHtml(hitUserObj, hitUid === topUid, hitUid, false);
                let row = rows[idx];

                if (row.cells[0].innerText !== rankText.toString()) row.cells[0].innerText = rankText;

                if (row.cells[1].innerHTML !== nameHtml) {
                    row.cells[1].innerHTML = nameHtml;
                    row.cells[1].style.fontWeight = "bold";
                }

                let payoutText = rec.payout.toLocaleString();
                if (row.cells[2].innerText !== payoutText) {
                    row.cells[2].innerText = payoutText;
                    row.cells[2].style.color = "#ff5252";
                    row.cells[2].style.fontWeight = "bold";
                }

                if (row.cells[3].innerText !== rec.date) {
                    row.cells[3].innerText = rec.date;
                    row.cells[3].style.fontSize = "0.8em";
                    row.cells[3].style.color = "#888";
                }
            });
        }

        // ==========================================
        // 🚨 極限慳流量架構：精準讀取
        // ==========================================
        window.globalUsersData = {};
        let topUid = null;

        async function fetchRankingsAndUsers() {
            try {
                const rankSnap = await db.ref('machine_rankings/' + machineName)
                    .orderByChild('payout')
                    .limitToLast(10)
                    .once('value');

                currentMachineRankings = [];
                if (rankSnap.exists()) {
                    rankSnap.forEach(child => { currentMachineRankings.push(child.val()); });
                    currentMachineRankings.reverse();
                }

                let promises = [];

                promises.push(
                    db.ref('users').orderByChild('balance').limitToLast(1).once('value').then(snap => {
                        if (snap.exists()) {
                            snap.forEach(child => {
                                topUid = child.key;
                                window.globalUsersData[child.key] = child.val();
                            });
                        }
                    })
                );

                if (uid) {
                    promises.push(
                        db.ref('users/' + uid).once('value').then(snap => {
                            if (snap.exists()) {
                                let u = snap.val();
                                window.globalUsersData[uid] = u;
                                let needsUpdate = false;
                                let updates = {};
                                if ((u.single_hell_count || 0) >= 10 && !u.title_hell) { updates.title_hell = true; u.title_hell = true; needsUpdate = true; }
                                if ((u.runthrough_count || 0) >= 7 && !u.title_runthrough) { updates.title_runthrough = true; u.title_runthrough = true; needsUpdate = true; }
                                if (needsUpdate && firebase.auth().currentUser && firebase.auth().currentUser.uid === uid) {
                                    db.ref(`users/${uid}`).update(updates).catch(e => console.warn(e));
                                }
                            }
                        })
                    );
                }

                let uniqueUids = [...new Set(currentMachineRankings.map(r => r.uid).filter(Boolean))];
                uniqueUids.forEach(targetUid => {
                    if (!window.globalUsersData[targetUid]) {
                        promises.push(
                            db.ref('users/' + targetUid).once('value').then(snap => {
                                if (snap.exists()) {
                                    window.globalUsersData[targetUid] = snap.val();
                                }
                            })
                        );
                    }
                });

                let legacyNames = [...new Set(currentMachineRankings.filter(r => !r.uid).map(r => r.user))];
                legacyNames.forEach(name => {
                    promises.push(
                        db.ref('users').orderByChild('username').equalTo(name).once('value').then(snap => {
                            if (snap.exists()) {
                                snap.forEach(child => {
                                    window.globalUsersData[child.key] = child.val();
                                });
                            }
                        })
                    );
                });

                await Promise.all(promises);

                if (uid && !window._isMyProfileListening) {
                    window._isMyProfileListening = true;
                    db.ref('users/' + uid).on('value', snap => {
                        if (snap.exists()) {
                            window.globalUsersData[uid] = snap.val();
                            if (window.currentOpenProfileUid === uid) {
                                window.showPluginProfile(uid);
                            }
                        }
                    });
                }

                renderMachineRankings();
                if (window.currentOpenProfileUid) window.showPluginProfile(window.currentOpenProfileUid);

                // 👇 🌟 加入呢句：每次載入排行榜，自動執垃圾 🌟 👇
                cleanupMachineRankings(machineName);

            } catch (error) {
                console.error("データの読み込みに失敗しました:", error);
            }
        }

        fetchRankingsAndUsers();

        // 🌟 清理多餘排行榜數據 (僅限管理員執行，避免一般玩家彈權限警告及浪費下載流量) 🌟
        function cleanupMachineRankings(mName) {
            if (!auth.currentUser || auth.currentUser.uid !== 'C0Vb4j4rJnZ2KUoxktP1N3eTqAk1') return;
            const ref = db.ref('machine_rankings/' + mName);
            ref.once('value').then(snap => {
                if (!snap.exists()) return;
                let records = [];
                snap.forEach(child => {
                    records.push({ key: child.key, payout: child.val().payout || 0, date: child.val().date || "" });
                });
                
                // 依據出玉由大到小排序
                records.sort((a, b) => b.payout - a.payout);
                
                // 取得今日日期字串 (例如 "9/22")
                const todayDate = getJSTDate();
                const todayStr = `${todayDate.getMonth() + 1}/${todayDate.getDate()}`;

                // 準備保留名單 (Set 可以防止重複加入)
                let keysToKeep = new Set();
                
                // 1. 保留歷史出玉最高嘅頭 12 名
                for (let i = 0; i < Math.min(12, records.length); i++) {
                    keysToKeep.add(records[i].key);
                }
                
                // 2. 🛡️ 免死金牌：強制保留所有「今日」嘅紀錄，確保「本日の一撃王」正常運作
                records.forEach(rec => {
                    if (rec.date === todayStr) {
                        keysToKeep.add(rec.key);
                    }
                });

                // 執行刪除：唔喺保留名單入面嘅舊垃圾，全部清走
                records.forEach(rec => {
                    if (!keysToKeep.has(rec.key)) {
                        ref.child(rec.key).remove().catch(() => {});
                    }
                });
            });
        }

        function disableMachine(msgText = "⛔ 本日の上限に達しました") {
            let playBtn = document.getElementById("btn-play");
            if (playBtn) {
                playBtn.disabled = true;
                playBtn.innerText = msgText;
            }
            showLimitPopup();
        }

        // 🌟 全新雙按鈕 Popup 限制視窗 🌟
        function showLimitPopup() {
            if (document.getElementById('spin-limit-overlay')) return;

            // 建立半透明黑色遮罩層
            const overlay = document.createElement('div');
            overlay.id = 'spin-limit-overlay';
            overlay.style.cssText = `
                position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                background: rgba(0,0,0,0.85); z-index: 10000;
                display: flex; justify-content: center; align-items: center;
                animation: fadeIn 0.2s;
            `;

            // 建立彈出視窗
            const popup = document.createElement('div');
            popup.style.cssText = `
                background: #111; border: 2px solid #00e5ff; border-radius: 10px;
                padding: 25px; text-align: center; max-width: 400px; width: 90%;
                color: #fff; box-shadow: 0 0 20px rgba(0,229,255,0.5);
            `;

            // 視窗內容 (加入雙按鈕)
            popup.innerHTML = `
                <h2 style="color: #00e5ff; margin-top: 0; font-size: 1.5em;">⚠️ 本日の上限に達しました</h2>
                <p style="margin-bottom: 20px; color: #ccc; font-size: 1.1em;">本日の回転数が上限に達しました。<br>以下から選択してください：</p>
                
                <button id="btn-watch-ad-popup" style="
                    background: #ff1744; color: white; border: none; padding: 14px 20px;
                    font-size: 1.1em; border-radius: 5px; cursor: pointer; width: 100%;
                    margin-bottom: 12px; font-weight: bold; transition: 0.2s;
                    box-shadow: 0 0 10px rgba(255,23,68,0.5);
                " onmouseover="this.style.transform='scale(1.02)'" onmouseout="this.style.transform='scale(1)'">
                    📺 広告を見て +4000回転 解鎖
                </button>
                
                <div style="margin: 15px 0; color: #777; font-size: 0.9em;">— もしくは —</div>
                
                <button id="btn-sponsor-popup" style="
                    background: #00e676; color: #000; border: none; padding: 14px 20px;
                    font-size: 1.1em; border-radius: 5px; cursor: pointer; width: 100%;
                    font-weight: bold; transition: 0.2s;
                    box-shadow: 0 0 10px rgba(0,230,118,0.5);
                " onmouseover="this.style.transform='scale(1.02)'" onmouseout="this.style.transform='scale(1)'">
                    ☕ 個人開発者を支援して VIP 永久解鎖、無限の回転数を獲得
                </button>
            `;

            overlay.appendChild(popup);
            document.body.appendChild(overlay);

            // 綁定睇廣告按鈕事件
            const adBtn = document.getElementById('btn-watch-ad-popup');
            adBtn.onclick = function() {
                adBtn.disabled = true;
                window.open(ADSTERRA_DIRECT_LINK, '_blank');
                
                let secondsLeft = 15;
                adBtn.innerText = `⏳ 広告確認中 (${secondsLeft}s)...`;

                let countdown = setInterval(() => {
                    secondsLeft--;
                    if (secondsLeft > 0) {
                        adBtn.innerText = `⏳ 広告確認中 (${secondsLeft}s)...`;
                    } else {
                        clearInterval(countdown);
                        document.body.removeChild(overlay);
                        
                        userData.max_allowed_spins += 4000;
                        userRef.update({ max_allowed_spins: userData.max_allowed_spins }).then(() => {
                            window.alert("🎉 認証成功！上限が +4000回転 追加されました！\n(システムを再起動します)");
                            window.location.reload();
                        });
                    }
                }, 1000);
            };

            // 綁定贊助按鈕事件
            document.getElementById('btn-sponsor-popup').onclick = function() {
                window.location.href = 'index.html?sponsor=1';
            };
        }

        setTimeout(() => { if (userData.daily_spins >= userData.max_allowed_spins) disableMachine(); }, 500);

        let lastUI_spins = 0;
        let lastUI_payout = 0;
        let completeTriggeredThisRush = false;

        let lastSyncedSpins = userData.daily_spins || 0;
        let lastSyncedBalance = (typeof userData.balance === 'number') ? userData.balance : 0;
        let lastCloudSyncDoneAt = 0;
        let currentSyncPromise = null;
        let pendingSync = false;
        let pendingHasPayout = false;
        let lastSyncFailed = false;
        let syncTimer = null;
        const CLOUD_SYNC_MIN_GAP = 800;

        function doCloudSyncNow() {
            if (!pendingSync) return Promise.resolve(!lastSyncFailed);
            if (currentSyncPromise) {
                return currentSyncPromise.then(() => {
                    if (pendingSync && !lastSyncFailed) return doCloudSyncNow();
                    return !lastSyncFailed;
                });
            }
            if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }

            // 遵守 Firebase Rules: 單次 daily_spins 增量 <= 500
            const spinGap = userData.daily_spins - lastSyncedSpins;
            const sendsPartialSpins = spinGap > 400;
            const spinsToSend = sendsPartialSpins ? (lastSyncedSpins + 400) : userData.daily_spins;

            const sentBalance = currentWallet;
            const hadPayout = pendingHasPayout;
            const needsLastSync = hadPayout || (sentBalance > lastSyncedBalance);
            const updatePayload = {
                balance: sentBalance,
                daily_spins: spinsToSend,
                daily_profit: userData.daily_profit
            };
            if (needsLastSync) {
                updatePayload.last_sync = firebase.database.ServerValue.TIMESTAMP;
            }

            pendingSync = sendsPartialSpins;
            pendingHasPayout = false;
            lastSyncFailed = false;

            currentSyncPromise = userRef.update(updatePayload)
                .then(() => {
                    lastSyncedSpins = spinsToSend;
                    lastSyncedBalance = sentBalance;
                    lastCloudSyncDoneAt = Date.now();
                    return true;
                })
                .catch((err) => {
                    console.warn("雲端同步失敗:", err, updatePayload);
                    pendingSync = true;
                    lastSyncFailed = true;
                    if (needsLastSync) pendingHasPayout = true;
                    return false;
                })
                .finally(() => {
                    currentSyncPromise = null;
                    if (pendingSync && !syncTimer && !lastSyncFailed) {
                        syncTimer = setTimeout(() => { syncTimer = null; doCloudSyncNow(); }, CLOUD_SYNC_MIN_GAP);
                    }
                });

            return currentSyncPromise;
        }

        function scheduleCloudSync(hasPayout = false) {
            pendingSync = true;
            lastSyncFailed = false;
            if (hasPayout) pendingHasPayout = true;
            if (syncTimer) return;
            const elapsed = Date.now() - lastCloudSyncDoneAt;
            const waitMs = Math.max(150, CLOUD_SYNC_MIN_GAP - elapsed);
            syncTimer = setTimeout(() => {
                syncTimer = null;
                doCloudSyncNow();
            }, waitMs);
        }

        function flushForRanking() {
            if (!pendingSync && !currentSyncPromise) return Promise.resolve(!lastSyncFailed);
            const waitMs = Math.max(0, CLOUD_SYNC_MIN_GAP - (Date.now() - lastCloudSyncDoneAt));
            if (waitMs > 0) {
                return new Promise((resolve) => {
                    setTimeout(() => { doCloudSyncNow().then(resolve); }, waitMs);
                });
            }
            return doCloudSyncNow();
        }

        window.addEventListener("pagehide", () => { if (pendingSync) doCloudSyncNow(); });
        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "hidden" && pendingSync) doCloudSyncNow();
        });



        if (typeof window.updateUI === "function") {
            const originalUpdateUI = window.updateUI;
            window.updateUI = function () {
                const todayStr = getJSTDate().toDateString();
                if (userData.last_date !== todayStr) {
                    const hadPendingBalance = pendingSync;
                    if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
                    pendingSync = false;
                    pendingHasPayout = false;
                    lastSyncFailed = false;
                    lastSyncedSpins = 0;
                    userData.daily_spins = 0;
                    userData.daily_profit = 0;
                    userData.last_date = todayStr;
                    const rolloverPayload = { daily_spins: 0, daily_profit: 0, last_date: todayStr };
                    if (hadPendingBalance) {
                        rolloverPayload.balance = currentWallet;
                        if (currentWallet > lastSyncedBalance) {
                            rolloverPayload.last_sync = firebase.database.ServerValue.TIMESTAMP;
                        }
                    }
                    userRef.update(rolloverPayload).then(() => {
                        if (hadPendingBalance) lastSyncedBalance = currentWallet;
                    });

                    
                    let playBtn = document.getElementById("btn-play");
                    if (playBtn && playBtn.disabled) {
                        playBtn.disabled = false;
                        playBtn.innerText = "▶️ 遊技開始";
                    }
                    // 取代原本嘅 adBtn.remove()
                    let overlay = document.getElementById("spin-limit-overlay");
                    if (overlay) overlay.remove();
                }
                
                originalUpdateUI();
                translateDOM();

                let spinEl = document.getElementById("ui-spins");
                let payoutEl = document.getElementById("ui-payout");
                let rushEl = document.getElementById("ui-rush");

                if (!spinEl || !payoutEl) return;

                let isLeftHandSpecial = spinEl.innerText.includes('CZ中') || spinEl.innerText.includes('宴中');
                let isRushUI = !isLeftHandSpecial && (spinEl.innerText.includes('中') || spinEl.innerText.includes('/') || spinEl.innerText.includes('残') || spinEl.innerText.includes('BATTLE') || spinEl.innerText.includes('RUSH') || spinEl.innerText.includes('ST'));

                let new_spins;
                if (isLeftHandSpecial) {
                    new_spins = lastUI_spins + 1;
                } else if (isRushUI) {
                    new_spins = lastUI_spins;
                } else {
                    let spinRawText = spinEl.innerText.replace(/,/g, '');
                    let matchSpins = spinRawText.match(/\d+/);
                    new_spins = matchSpins ? parseInt(matchSpins[0]) : 0;
                }


                let payoutMatch = payoutEl.innerText.replace(/,/g, '').match(/\d+/);
                let new_payout = payoutMatch ? parseInt(payoutMatch[0], 10) : 0;
                let new_rush = rushEl ? (parseInt(rushEl.innerText.replace(/,/g, '')) || 0) : 0;

                if (new_spins > 100 && new_spins > currentMaxHamari) {
                    currentMaxHamari = new_spins;
                    const todayDate = getJSTDate();
                    const dateStr = `${todayDate.getMonth() + 1}/${todayDate.getDate()}`;

                    db.ref('server_records/max_hamari').transaction((currentData) => {
                        if (currentData === null || new_spins > currentData.spins) {
                            return { uid: uid, user: currentUserName, spins: new_spins, machine: machineName, date: dateStr };
                        }
                        return;
                    });
                }

                if (new_payout > window.latest_payout_for_share) {
                    window.latest_payout_for_share = new_payout;
                    window.latest_rush_for_share = new_rush;
                }

                let spin_diff = new_spins - lastUI_spins;
                let payout_diff = new_payout - lastUI_payout;

                if (new_payout === 0) {
                    let alreadySaved = completeTriggeredThisRush;
                    completeTriggeredThisRush = false;

                    if (lastUI_payout >= 10000 && !alreadySaved) {
                        const savedPayout = lastUI_payout;
                        const todayDate = getJSTDate();
                        const dateStr = `${todayDate.getMonth() + 1}/${todayDate.getDate()}`;
                        const dateKey = `${todayDate.getFullYear()}_${todayDate.getMonth() + 1}_${todayDate.getDate()}`;

                        flushForRanking().then((ok) => {
                            if (!ok) return;
                            db.ref('machine_rankings/' + machineName).push({ uid: uid, user: currentUserName, payout: savedPayout, date: dateStr })
                                .then(() => cleanupMachineRankings(machineName));

                            db.ref('server_records/daily_best').transaction((curr) => {
                                if (!curr || curr.date !== dateStr || savedPayout > curr.payout) {
                                    return { uid: uid, user: currentUserName, payout: savedPayout, date: dateStr, processed: false };
                                }
                                return;
                            });

                            db.ref(`server_records/daily_bests_log/${dateKey}`).transaction((curr) => {
                                if (!curr || savedPayout > curr.payout) {
                                    return { uid: uid, user: currentUserName, payout: savedPayout, date: dateStr, processed: false };
                                }
                                return;
                            });
                        });
                    }
                }

                if (spin_diff < 0) spin_diff = 0;
                else if (spin_diff > 100) spin_diff = 1;
                if (payout_diff < 0) payout_diff = new_payout;

                let needUpdateCloud = false;
                let sessionNetProfit = 0;

                if (spin_diff > 0) {
                    if (userData.daily_spins >= userData.max_allowed_spins) {
                        disableMachine();
                        window.alert("⚠️ お知らせ：本日の上限に達しました！広告を見て枠を増やせます。");
                        throw new Error("Daily spin limit reached!");
                    }
                    userData.daily_spins += spin_diff;
                    let cost = spin_diff * spinCost;
                    currentWallet -= cost;
                    sessionNetProfit -= cost;
                    needUpdateCloud = true;
                }

                let blockedPayout = false;
                if (payout_diff > 0) {
                    const realPayout = (typeof game !== 'undefined')
                        ? (typeof game.session_payout === 'number' ? game.session_payout : (typeof game.payout === 'number' ? game.payout : null))
                        : null;
                    const isDomTampered = (realPayout !== null && Math.abs(new_payout - realPayout) > 1);
                    if (payout_diff > 130000 || isDomTampered) {
                        console.warn("異常派彩被攔截", { machineName, payout_diff, new_payout, realPayout });
                        blockedPayout = true;
                        lastUI_payout = new_payout;
                    } else {
                        let gain = payout_diff * exchangeRate;
                        currentWallet += gain;
                        sessionNetProfit += gain;
                        needUpdateCloud = true;
                    }
                }

                if (needUpdateCloud) {
                    userData.balance = currentWallet;
                    userData.daily_profit = (userData.daily_profit || 0) + sessionNetProfit;
                    scheduleCloudSync(payout_diff > 0 && !blockedPayout);
                }


                renderWallet();
                lastUI_spins = new_spins;
                lastUI_payout = new_payout;

                if (new_payout >= 95000 && !completeTriggeredThisRush && !blockedPayout) {
                    completeTriggeredThisRush = true;
                    const todayDate = getJSTDate();
                    const dateStr = `${todayDate.getMonth() + 1}/${todayDate.getDate()}`;
                    const dateKey = `${todayDate.getFullYear()}_${todayDate.getMonth() + 1}_${todayDate.getDate()}`;

                    const savedCompletePayout = new_payout;
                    flushForRanking().then((ok) => {
                            if (!ok) return;
                        db.ref('machine_rankings/' + machineName).push({ uid: uid, user: currentUserName, payout: savedCompletePayout, date: dateStr })
                            .then(() => cleanupMachineRankings(machineName));

                        db.ref('server_records/daily_best').transaction((curr) => {
                            if (!curr || curr.date !== dateStr || savedCompletePayout > curr.payout) {
                                return { uid: uid, user: currentUserName, payout: savedCompletePayout, date: dateStr, processed: false };
                            }
                            return;
                        });

                        db.ref(`server_records/daily_bests_log/${dateKey}`).transaction((curr) => {
                            if (!curr || savedCompletePayout > curr.payout) {
                                return { uid: uid, user: currentUserName, payout: savedCompletePayout, date: dateStr, processed: false };
                            }
                            return;
                        });
                    });
                    if (!userData.has_completed) {
                        userData.has_completed = true;
                        userRef.update({ has_completed: true });
                        window.alert("🎉【コンプリート機能 発動】🎉\n95,000発達成おめでとうございます！\n名誉の証として、プレイヤー名が虹色に輝くようになりました！\n\n※コンプリート機能により、現在のRUSHは強制終了となります。");
                    } else {
                        window.alert("🎉【コンプリート機能 発動】🎉\n95,000発到達！\n\n※コンプリート機能により、現在のRUSHは強制終了となります。");
                    }
                    
                    // 👇 🌟 加入呢段：真正強制結束所有機台嘅 RUSH 🌟 👇
                    if (window.game) {
                        window.game.state = "NORMAL"; // 強制將狀態改為 NORMAL，打破所有機嘅 RUSH while 迴圈
                        if (typeof window.game.record_history === 'function') {
                            window.game.record_history(); // 強制寫入最終出玉同連莊履歷
                        }
                    }
                    window.isPlaying = false; // 停止外層 startPlay 迴圈
                    // 👆 🌟 加入完畢 🌟 👆

                    setTimeout(() => {
                        let playBtn = document.getElementById("btn-play");
                        if (playBtn) playBtn.disabled = false;
                        window.updateUI();
                    }, 100);
                }

                if (userData.daily_spins >= userData.max_allowed_spins) disableMachine();
            };
        }

        // 🌟 萬能防吞錢補丁：攔截機台嘅 record_history()，防止先清零後 updateUI() 吞錢／漏扣轉
        function installRecordHistoryGuard() {
            if (typeof game === 'undefined' || !game) return;
            const proto = Object.getPrototypeOf(game);
            const target = (proto && proto !== Object.prototype && typeof proto.record_history === 'function')
                ? proto
                : (typeof game.record_history === 'function' ? game : null);
            if (!target || target._recordHistoryGuarded) return;
            target._recordHistoryGuarded = true;

            const origRecordHistory = target.record_history;
            target.record_history = function (...args) {
                const curPayout = typeof this.session_payout === 'number' ? this.session_payout
                    : (typeof this.payout === 'number' ? this.payout : 0);
                const curSpins = typeof this.session_spins === 'number' ? this.session_spins
                    : (typeof this.spins === 'number' ? this.spins : 0);

                const spinEl = document.getElementById("ui-spins");
                const spinTxt = spinEl ? spinEl.innerText : "";
                const isLeftHandSpecial = spinTxt.includes('CZ中') || spinTxt.includes('宴中');
                const isRushUI = !isLeftHandSpecial && (
                    spinTxt.includes('中') || spinTxt.includes('/') || spinTxt.includes('残') ||
                    spinTxt.includes('BATTLE') || spinTxt.includes('RUSH') || spinTxt.includes('ST')
                );

                const needSyncPayout = curPayout > lastUI_payout;
                const needSyncSpins = !isRushUI && !isLeftHandSpecial && curSpins > lastUI_spins;

                if (needSyncPayout && isLeftHandSpecial) {
                    // 避免喺 CZ中 / 宴中 狀態下重行 updateUI() 多扣 1 轉，淨係補返未入數嘅出玉
                    const diff = curPayout - lastUI_payout;
                    if (diff > 0 && diff <= 130000) {
                        const gain = diff * exchangeRate;
                        currentWallet += gain;
                        userData.balance = currentWallet;
                        userData.daily_profit = (userData.daily_profit || 0) + gain;
                        lastUI_payout = curPayout;
                        if (curPayout > window.latest_payout_for_share) {
                            window.latest_payout_for_share = curPayout;
                        }
                        scheduleCloudSync(true);
                        renderWallet();
                    }
                } else if ((needSyncPayout || needSyncSpins) && typeof window.updateUI === "function") {
                    try {
                        window.updateUI();
                    } catch (e) {
                        console.warn("record_history 補結算被攔截:", e);
                    }
                }

                return origRecordHistory.apply(this, args);
            };
        }
        installRecordHistoryGuard();

        function getShareText(payout, rushCount) {
            const compText = payout >= 95000 ? "\n🎉【完成全機種挑戰！】🎉" : "";
            return `【一撃獲得 ${payout.toLocaleString()} 玉！】${compText}\n🎰 機種：${machineName}\n💥 本次出玉：${payout.toLocaleString()} 玉（${rushCount} 連莊）\n\n你今日嘅運氣有幾勁？🔥\n#柏青哥模擬器 #柏青哥 #網頁版柏青哥 #免費遊戲 #神抽`;
        }

        function getThreadsShareUrl(text) {
            return `https://www.threads.com/intent/post?text=${encodeURIComponent(`${text}\n\n${window.location.href}`)}`;
        }

        function openThreadsShare(text, shareWindow = null) {
            const shareUrl = getThreadsShareUrl(text);
            if (shareWindow && !shareWindow.closed) {
                shareWindow.location.href = shareUrl;
                shareWindow.focus();
                return;
            }
            const openedWindow = window.open(shareUrl, '_blank');
            if (!openedWindow) {
                window.alert('ポップアップがブロックされました。ブラウザのポップアップ許可後、もう一度お試しください。');
            }
        }

        function createShareCardBlob(payout, rushCount) {
            return new Promise((resolve) => {
                const canvas = document.createElement('canvas');
                canvas.width = 1200;
                canvas.height = 630;
                const context = canvas.getContext('2d');
                if (!context) {
                    resolve(null);
                    return;
                }

                const background = context.createLinearGradient(0, 0, 1200, 630);
                background.addColorStop(0, '#090b16');
                background.addColorStop(0.55, '#17102d');
                background.addColorStop(1, '#5b1729');
                context.fillStyle = background;
                context.fillRect(0, 0, canvas.width, canvas.height);

                context.globalAlpha = 0.2;
                context.fillStyle = '#ffca28';
                context.beginPath();
                context.arc(1030, 80, 190, 0, Math.PI * 2);
                context.fill();
                context.fillStyle = '#00e5ff';
                context.beginPath();
                context.arc(120, 590, 150, 0, Math.PI * 2);
                context.fill();
                context.globalAlpha = 1;

                context.strokeStyle = '#ffca28';
                context.lineWidth = 4;
                context.strokeRect(28, 28, 1144, 574);
                context.textBaseline = 'middle';
                context.fillStyle = '#ffca28';
                context.font = 'bold 32px "Noto Sans JP", sans-serif';
                context.fillText('🎰 バーチャル パチンコホール', 70, 90);

                context.fillStyle = '#ffffff';
                context.font = 'bold 48px "Noto Sans JP", sans-serif';
                const title = machineName.length > 24 ? `${machineName.slice(0, 24)}…` : machineName;
                context.fillText(title, 70, 170);

                context.fillStyle = '#ffeb3b';
                context.font = '900 106px "Noto Sans JP", sans-serif';
                context.fillText(`${payout.toLocaleString()} 玉`, 70, 330);

                context.fillStyle = '#ffffff';
                context.font = 'bold 38px "Noto Sans JP", sans-serif';
                context.fillText(`${rushCount.toLocaleString()} 連莊`, 75, 415);
                context.fillStyle = payout >= 95000 ? '#ff80ab' : '#9cefff';
                context.font = 'bold 30px "Noto Sans JP", sans-serif';
                context.fillText(payout >= 95000 ? '🎉 完成全機種挑戰！' : '一擊戦績達成！', 75, 500);

                context.fillStyle = '#c9d1d9';
                context.font = '24px "Noto Sans JP", sans-serif';
                context.fillText('免費網頁版柏青哥模擬器', 760, 550);
                canvas.toBlob(resolve, 'image/png');
            });
        }

        function downloadShareCard() {
            const payout = window.latest_payout_for_share || 0;
            const rushCount = window.latest_rush_for_share || 0;
            if (payout < 10000) {
                window.alert("一万発を達成してから画像を保存してください！");
                return;
            }
            createShareCardBlob(payout, rushCount).then((blob) => {
                if (!blob) return;
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = `pachinko-result-${payout}.png`;
                link.click();
                setTimeout(() => URL.revokeObjectURL(link.href), 1000);
            });
        }

        const playBtn = document.getElementById("btn-play");
        const btnContainer = playBtn ? playBtn.parentNode : null;

        if (btnContainer) {
            const shareBtn = document.createElement("button");
            shareBtn.id = "btn-share-x";
            shareBtn.innerText = "𝕏 一万発達成！ポストする";
            shareBtn.style.cssText = "background-color: #000; color: #ffca28; border: 2px solid #ffca28; display: none; margin-left: 5px; box-shadow: 0 0 15px rgba(255, 202, 40, 0.6); cursor: pointer; padding: 12px 25px; font-size: 1.1em; border-radius: 5px; font-weight: bold;";

            shareBtn.onclick = () => {
                let payout = window.latest_payout_for_share || 0;
                let rushCount = window.latest_rush_for_share || 0;
                if (payout < 10000) { window.alert("一万発を達成してからポストしてください！"); return; }
                const text = `【一撃一万発達成！】\n🎰 機種：${machineName}\n💥 今回の獲得出玉：${payout.toLocaleString()}玉 (${rushCount}連チャン)\n\n今日のヒキは神レベル！？🔥\n#パチンコ #神引き #一万発 #パチンコシミュレーター`;
                let url = window.location.href;
                let shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
                window.open(shareUrl, '_blank');
            };
            btnContainer.appendChild(shareBtn);

            const threadsBtn = document.createElement("button");
            threadsBtn.id = "btn-share-threads";
            threadsBtn.innerText = "🧵 Threadsで戦績をシェア";
            threadsBtn.style.cssText = "background-color: #17102d; color: #ffca28; border: 2px solid #ffca28; display: none; margin-left: 5px; box-shadow: 0 0 12px rgba(255, 202, 40, 0.35); cursor: pointer; padding: 12px 20px; font-size: 1.1em; border-radius: 5px; font-weight: bold;";
            threadsBtn.onclick = async () => {
                const payout = window.latest_payout_for_share || 0;
                const rushCount = window.latest_rush_for_share || 0;
                if (payout < 10000) { window.alert("一万発を達成してからシェアしてください！"); return; }
                const text = getShareText(payout, rushCount);
                const shareWindow = window.open('about:blank', '_blank');
                if (navigator.share && navigator.canShare) {
                    const blob = await createShareCardBlob(payout, rushCount);
                    const file = blob ? new File([blob], `pachinko-result-${payout}.png`, { type: 'image/png' }) : null;
                    if (file && navigator.canShare({ files: [file] })) {
                        try {
                            if (shareWindow && !shareWindow.closed) shareWindow.close();
                            await navigator.share({ title: 'パチンコ実績', text, url: window.location.href, files: [file] });
                            return;
                        } catch (error) {
                            if (error.name === 'AbortError') return;
                        }
                    }
                }
                openThreadsShare(text, shareWindow);
            };
            btnContainer.appendChild(threadsBtn);

            const imageBtn = document.createElement("button");
            imageBtn.id = "btn-save-share-image";
            imageBtn.innerText = "🖼️ 戦績画像を保存";
            imageBtn.style.cssText = "background-color: #17102d; color: #ffca28; border: 2px solid #ffca28; display: none; margin-left: 5px; box-shadow: 0 0 12px rgba(255, 202, 40, 0.35); cursor: pointer; padding: 12px 20px; font-size: 1.1em; border-radius: 5px; font-weight: bold;";
            imageBtn.onclick = downloadShareCard;
            btnContainer.appendChild(imageBtn);

            if (playBtn) {
                const observer = new MutationObserver((mutations) => {
                    mutations.forEach((mutation) => {
                        if (mutation.type === "attributes" && mutation.attributeName === "disabled") {
                            let sBtn = document.getElementById("btn-share-x");
                            let threadsShareBtn = document.getElementById("btn-share-threads");
                            let saveImageBtn = document.getElementById("btn-save-share-image");
                            if (!playBtn.disabled) {
                                playBtn.innerText = "▶️ プレイ続行";
                                const canShare = window.latest_payout_for_share >= 10000;
                                if (sBtn) sBtn.style.display = canShare ? "inline-block" : "none";
                                if (threadsShareBtn) threadsShareBtn.style.display = canShare ? "inline-block" : "none";
                                if (saveImageBtn) saveImageBtn.style.display = canShare ? "inline-block" : "none";
                            } else {
                                if (sBtn) sBtn.style.display = "none";
                                if (threadsShareBtn) threadsShareBtn.style.display = "none";
                                if (saveImageBtn) saveImageBtn.style.display = "none";
                                window.latest_payout_for_share = 0;
                                window.latest_rush_for_share = 0;
                            }
                        }
                    });
                });
                observer.observe(playBtn, { attributes: true });
            }
        }
    }
});

if (typeof window.addLog === "function") {
    const originalAddLog = window.addLog;
    window.addLog = function (text, className = "") {
        if (text.includes("播放") || text.includes("再生") || text.includes("mp4") || text.includes("音效") || text.includes("請稍候")) {
            return;
        }
        let translatedText = text;
        translatedText = translatedText.replace(/STOCK獲得！(\d+)玉 \(剩餘 (\d+)轉\)/g, "STOCK獲得！$1玉 (残り $2回転)");
        translatedText = translatedText.replace(/剩餘 (\d+) 轉/g, "残り $1 回転");
        translatedText = translatedText.replace(/獲得 (\d+) 玉/g, "$1 玉獲得");
        translatedText = translatedText.replace(/大當り！ (\d+)連莊/g, "大当り！ $1連チャン");

        for (let [zh, ja] of Object.entries(dict)) {
            if (translatedText.includes(zh)) translatedText = translatedText.split(zh).join(ja);
        }
        originalAddLog(translatedText, className);
    };
}

const originalPlay = HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play = function () {
    this.muted = true;
    setTimeout(() => { this.dispatchEvent(new Event("ended")); }, 10);
    return Promise.resolve();
};

setTimeout(() => {
    if (typeof window.playVideoPopupAndWait === "function") {
        window.playVideoPopupAndWait = function () { return Promise.resolve(); };
    }
}, 100);

// ==========================================
// 🏆 全自動稱號判定系統 (Log Interceptor)
// ==========================================
window._lastLoggedSpins = 0; 
window._lastHellCountedSpin = -1; 

setTimeout(() => {
    if (typeof window.addLog === "function") {
        const originalAddLog = window.addLog;
        window.addLog = function (text, className = "") {
            if (text.includes("播放") || text.includes("再生") || text.includes("mp4") || text.includes("音效") || text.includes("請稍候")) {
                return;
            }

            let translatedText = text;
            translatedText = translatedText.replace(/STOCK獲得！(\d+)玉 \(剩餘 (\d+)轉\)/g, "STOCK獲得！$1玉 (残り $2回転)");
            translatedText = translatedText.replace(/剩餘 (\d+) 轉/g, "残り $1 回転");
            translatedText = translatedText.replace(/獲得 (\d+) 玉/g, "$1 玉獲得");
            translatedText = translatedText.replace(/大當り！ (\d+)連莊/g, "大当り！ $1連チャン");

            for (let [zh, ja] of Object.entries(dict)) {
                if (translatedText.includes(zh)) translatedText = translatedText.split(zh).join(ja);
            }

            originalAddLog(translatedText, className);

            try {
                const user = firebase.auth().currentUser;
                if (!user) return;
                const titleDb = firebase.database();
                const uid = user.uid;
                const machineTitle = document.querySelector('h1') ? document.querySelector('h1').innerText : "";
                const rushEl = document.getElementById('ui-rush');
                const rushCount = rushEl ? parseInt(rushEl.innerText) : 0;

                let spinMatch = translatedText.match(/\[\s*(\d+)\s*(?:回轉|回転)/);
                if (spinMatch && !translatedText.includes("ST") && !translatedText.includes("残保留") && !translatedText.includes("電サポ")) {
                    window._lastLoggedSpins = parseInt(spinMatch[1]);
                }
                let actualSpins = window._lastLoggedSpins || 0;

                const pageName = location.pathname.split('/').pop().toLowerCase();
        
                // 👇 嚴格限定 1/399 以上機種（已剔除 349 / 319 機，並補齊最新 399+ 機種）
                const heavyMachinePages = new Set([
                    'bluelock.html', 'edens.html', 'ghoul399.html', 'ghoul999.html',
                    'hokuto10.html', 'hokuto11.html', 'mushoku.html', 'seed.html',
                    'slime.html', 'takt.html', 'majo.html', 'utaware.html',
                    'fireforce2_399.html', 'otome7.html', 'garo12.html', 'garo13.html', 'kinnikuman.html',
                    'cafeterrace.html', 'cafeterrace_heroine.html', 'baki2.html', 'gensan2.html',
                    'symphogear4.html', 'bastard.html', 'nyanko.html', 'shangrila.html',
                    'iseleve_gyakuten.html'
                ]);


                const isHeavyMachine = heavyMachinePages.has(pageName) || /(?:399|437|487|499|999|1394|北斗|無職転生|EDENS|SEED|転生したらスライム|takt|タクト|魔女と野獣|うたわれるもの|戦国乙女|牙狼|キン肉マン|カフェテラス|バキ|大工の源さん|シンフォギア|BASTARD|にゃんこ大戦争|シャングリラ)/i.test(machineTitle);

                const isRealRushEnter = /(RUSH|IMPACT MODE|BATTLE|LT|右打ち|玖千ノ宴).*?(突入|直行|開始)/.test(translatedText) && !/チャレンジ|JUDGE|CZ|非突入|失敗/.test(translatedText);

                // ✨ 神の引き
                if (isRealRushEnter && actualSpins === 1 && isHeavyMachine) {
                    titleDb.ref('users/' + uid).update({ title_godpull: true });
                    window._lastLoggedSpins = 0;
                    if (!window._godpull_awarded) {
                        window._godpull_awarded = true;
                        window.alert("🎉 伝説の称号【✨ 神の引き】を獲得しました！\nプロフィールから装備できます！");
                    }
                }

                // ⚡ 駆け抜け王
                const isRushChallengeFailure = /チャレンジ失敗|CZ失敗|JUDGE失敗|時短終了|任務失敗|チャンスタイム終了|昇格失敗/.test(translatedText);
                const isRushEnd = /RUSH\s*終了|IMPACT MODE終了|ST抜け|ST終了|LT終了|決着.*RUSH終了|BATTLE敗北|バトル敗北|ボールを奪われた.*転落|ST.*スルー.*終了|ST駆け抜け.*終了|魂神の一撃.*失敗|敗北.*転落.*終了|(?:振り分け|退学).*通常へ転落|アルティメット終了|ワルプルギス終了/.test(translatedText)
                    && !isRushChallengeFailure;
                const isRunthroughExplicit = /駆け抜け|スルー/.test(translatedText) && !isRushChallengeFailure;

                const queueCounterInc = (queueKey, field, unlockField, threshold) => {
                    const ref = titleDb.ref('users/' + uid + '/' + field);
                    window[queueKey] = (window[queueKey] || Promise.resolve())
                        .then(() => ref.once('value'))
                        .then(snap => {
                            const cur = Number(snap.val());
                            const base = Number.isFinite(cur) && cur >= 0 ? cur : 0;
                            const next = base + 1;
                            return ref.set(next).then(() => {
                                if (next >= threshold) {
                                    return titleDb.ref('users/' + uid).update({ [unlockField]: true });
                                }
                            });
                        })
                        .catch(err => console.warn(field + ' 更新失敗:', err));
                };

                const queueCounterReset = (queueKey, field) => {
                    const ref = titleDb.ref('users/' + uid + '/' + field);
                    window[queueKey] = (window[queueKey] || Promise.resolve())
                        .then(() => ref.set(0))
                        .catch(err => console.warn(field + ' 重置失敗:', err));
                };

                if (isRushEnd || isRunthroughExplicit) {
                    if (isRunthroughExplicit || rushCount <= 1) {
                        queueCounterInc('_runQueue', 'runthrough_count', 'title_runthrough', 7);
                    } else {
                        queueCounterReset('_runQueue', 'runthrough_count');
                    }
                }

                // 💀 単発地獄
                const isNormalLoss = !isRushEnd && !isRunthroughExplicit
                    && (
                        isRushChallengeFailure
                        || /通常へ戻る|通常終了|通常へ|RUSH非突入/.test(translatedText)
                        || (/(CHARGE|チャージ)/i.test(translatedText) && !/突入|開始|昇格|成功/.test(translatedText))
                    );

                if (isNormalLoss) {
                    if (rushCount <= 1 && actualSpins !== window._lastHellCountedSpin) {
                        window._lastHellCountedSpin = actualSpins;
                        queueCounterInc('_hellQueue', 'single_hell_count', 'title_hell', 10);
                    }
                }

                if (isRealRushEnter || translatedText.includes("継続") || translatedText.includes("連)") || rushCount >= 2) {
                    queueCounterReset('_hellQueue', 'single_hell_count');
                }

                // ==========================================
                // 🌟 第三步：4 大機種傳說稱號判定系統 🌟
                // ==========================================
                const isBlueLock = pageName.includes("bluelock") || machineTitle.includes("ブルーロック");
                const isGhoul = pageName.includes("ghoul") || machineTitle.includes("東京喰種");
                const isLycoris = pageName.includes("lycoris") || machineTitle.includes("リコリス");
                const isMushoku = pageName.includes("mushoku") || machineTitle.includes("無職転生");

                // 👇👇👇 完美修復：優先讀取 (計 XXX玉)，防止畀 +3000玉 呃咗 👇👇👇
                let noCommaText = translatedText.replace(/,/g, '');
                let earnedBalls = 0;
                let matchTotal = noCommaText.match(/\(計\s*(\d+)玉\)/);
                if (matchTotal) {
                    earnedBalls = parseInt(matchTotal[1]); // 優先拎總數
                } else {
                    let matchSingle = noCommaText.match(/(\d+)玉/);
                    earnedBalls = matchSingle ? parseInt(matchSingle[1]) : 0; // 無總數先拎普通數字
                }
                // 👆👆👆 修復完畢 👆👆👆

                // 1. ⚽ Blue Lock
                if (isBlueLock) {
                    // 原本嘅稱號 (全回転 0.1%)
                    if (translatedText.includes("全回転")) {
                        titleDb.ref('users/' + uid).update({ title_bl_legend: true });
                        window.alert("🎉 伝説の称号【俺、はストライカーだ！】を獲得しました！\nプロフィールから装備できます！");
                    }
                    // 👇 全新エゴイスト稱號 (7500だけじゃ 0.5%)
                    if (translatedText.includes("7500だけじゃ、終われない")) {
                        titleDb.ref('users/' + uid).update({ title_egoist: true });
                        window.alert("🎉 伝説の称号【エゴイスト】を獲得しました！\nプロフィールから装備できます！");
                    }
                }
                
                // 2. 🩸 東京喰種
                if (isGhoul) {
                    // 第一個稱號：30,000玉 (僕は、喰種だ)
                    if (earnedBalls >= 30000) {
                        titleDb.ref('users/' + uid).update({ title_ghoul_legend: true });
                        if (!window._ghoul_awarded) {
                            window._ghoul_awarded = true; 
                            setTimeout(() => {
                                window.alert("🎉 伝説の称号【僕は、喰種だ】を獲得しました！\nプロフィールから装備できます！");
                            }, 16500); 
                        }
                    }
                    
                    // 第二個稱號：Charge昇格 (何もできないのは、もう嫌なんだ)
                    if (/(チャージ|CHARGE).*?(昇格)/.test(translatedText)) {
                        titleDb.ref('users/' + uid).update({ title_ghoul_charge: true });
                        if (!window._ghoul_charge_awarded) {
                            window._ghoul_charge_awarded = true; 
                            setTimeout(() => {
                                window.alert("🎉 伝説の称号【何もできないのは、もう嫌なんだ】を獲得しました！\nプロフィールから装備できます！");
                            }, 1500); 
                        }
                    }
                }

                // 3. 💩 Lycoris Recoil
                if (isLycoris) {
                    if (earnedBalls >= 30000) {
                        // 只負責喺 Firebase 幫玩家解鎖稱號
                        titleDb.ref('users/' + uid).update({ title_lycoris_legend: true });
                        // ❌ 刪除咗呢度嘅 setTimeout 同 window.alert，交畀 HTML 嗰邊處理
                    }
                }

                // 4. 🪄 無職転生
                if (isMushoku) {
                    if (isRushEnd || isNormalLoss) {
                        window._mushoku_6000_count = 0;
                    }
                    if (earnedBalls === 6000) {
                        window._mushoku_6000_count = (window._mushoku_6000_count || 0) + 1;
                        if (window._mushoku_6000_count >= 7) {
                            titleDb.ref('users/' + uid).update({ title_mushoku_legend: true });
                            // 🌟 修正：延遲 13.5 秒，等整個動畫播完先彈 Alert！
                            if (!window._mushoku_legend_awarded) {
                                window._mushoku_legend_awarded = true;
                                setTimeout(() => {
                                    window.alert("🎉 伝説の称号【ロキシーのパンツ御神体】を獲得しました！\nプロフィールから装備できます！");
                                }, 13500); 
                            }
                        }
                    }
                }
            } catch (error) {
                console.error('[Title interceptor] Error:', error);
            }
        };
    }
}, 2000);

window.toggleTitleChecks = function (mode) {
    window.HallShared.toggleTitleChecks(mode);
};

window.saveTitleSettings = function (uid) {
    window.HallShared.saveTitleSettings(uid)
        .then(saved => { if (saved) { alert("✅ 称号の表示設定を保存しました！"); location.reload(); } });
};

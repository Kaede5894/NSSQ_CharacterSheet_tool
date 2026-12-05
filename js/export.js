// シナリオ入力欄を追加する
function addScenarioField(data = {}) {
    const list = document.getElementById('scenarioList');
    if (!list) return;
    const div = document.createElement('div');
    div.className = 'scenario-box';
    div.innerHTML = `
    <div class="scenario-grid">
        <div>
            <label style="margin-top:0;">シナリオ名</label>
            <input type="text" class="sc-title" value="${data.title || ''}" placeholder="例: はじまりの迷宮" oninput="updatePreview()">
        </div>
        <div>
            <label style="margin-top:0;">通過日 (開始,終了)</label>
            <input type="text" class="sc-date" value="${data.date || ''}" placeholder="例: 2026/08/01〜08/02" oninput="updatePreview()">
        </div>
        <div>
            <label style="margin-top:0;">獲得経験点</label>
            <input type="number" class="sc-exp" value="${data.exp || 0}" min="0" max="999" oninput="recalculateLevelAndExp()">
        </div>
    </div>
    <label style="margin-top:5px;">メモ・感想など</label>
    <textarea class="sc-memo scenario-memo-area" placeholder="シナリオ中の出来事やメモ" oninput="updatePreview()">${data.memo || ''}</textarea>
    <button type="button" class="del-btn" onclick="this.parentElement.remove(); recalculateLevelAndExp();">このシナリオを削除</button>
    `;
    list.appendChild(div);
    recalculateLevelAndExp();
}

// ココフォリア用コマデータの生成
function generateCcfoliaData() {
    const nameEl = document.getElementById('charName');
    const mainClassEl = document.getElementById('mainClass');
    const subClassEl = document.getElementById('subClass');
    const levelEl = document.getElementById('charLevel');
    const expEl = document.getElementById('cumulativeExp');
    const hpEl = document.getElementById('hp');
    const tpEl = document.getElementById('tp');
    const fpEl = document.getElementById('fp');
    const bgEl = document.getElementById('charBackground');

    const name = nameEl ? nameEl.value : '';
    const mainClass = mainClassEl ? mainClassEl.value : '';
    const subClass = subClassEl ? subClassEl.value : '';
    const level = levelEl ? levelEl.value : '1';
    const exp = expEl ? expEl.value : '0';
    const hp = hpEl ? hpEl.value : '0';
    const tp = tpEl ? tpEl.value : '0';
    const fp = fpEl ? fpEl.value : '0';
    const background = bgEl ? bgEl.value : '';

    const mainInfo = classData[mainClass] || { pos: "-", type: "-" };
    const subInfo = classData[subClass] || { pos: "-", type: "-" };

    let memoContent = `【レベル】${level} (累積経験点: ${exp})\n【メイン】${mainClass} (適正: ${mainInfo.pos} / ${mainInfo.type})\n【サブ】${subClass} (適正: ${subInfo.pos} / ${subInfo.type})\n`;
    if (background.trim()) {
        memoContent += `\n【キャラクター背景】\n${background}\n`;
    }

    const ccfoliaObj = {
        "kind": "character",
        "data": {
            "name": name,
            "memo": memoContent,
            "initiative": 0,
            "externalUrl": "",
            "status": [
            { "label": "HP", "value": Number(hp), "max": Number(hp) },
            { "label": "TP", "value": Number(tp), "max": Number(tp) },
            { "label": "FP", "value": Number(fp), "max": Number(fp) }
            ],
            "params": [
            { "label": "Lv", "value": Number(level) },
            { "label": "メイン", "value": mainClass },
            { "label": "サブ", "value": subClass }
            ],
            "commands": "3d6+? >= ? 炎術式\n3d6+? >= ? 雷術式\n3d6+? >= ? 氷術式"
        }
    };
    return JSON.stringify(ccfoliaObj, null, 2);
}

function updatePreview() {
    const preview = document.getElementById('previewArea');
    if (preview) preview.textContent = generateCcfoliaData();
}

function copyForCcfolia() {
    const data = generateCcfoliaData();
    navigator.clipboard.writeText(data).then(() => {
        alert('ココフォリア用のデータをコピーしました！\nココフォリアのルーム画面で Ctrl+V を押してください。');
    }).catch(err => alert('コピーに失敗しました: ' + err));
}

function saveCharacterFile() {
    if (document.querySelector('.class-skill-level')) {
        characterSkillLevels = getCurrentSkillLevels();
    }
    const scenarios = [];
    document.querySelectorAll('.scenario-box').forEach(box => {
        scenarios.push({
            title: box.querySelector('.sc-title').value,
            date: box.querySelector('.sc-date').value,
            exp: box.querySelector('.sc-exp').value,

            memo: box.querySelector('.sc-memo').value
        });
    });

    const formData = {
        charName: document.getElementById('charName').value,
        mainClass: document.getElementById('mainClass').value,
        subClass: document.getElementById('subClass').value,
        hp: document.getElementById('hp').value,
        tp: document.getElementById('tp').value,
        fp: document.getElementById('fp').value,
        charBackground: document.getElementById('charBackground').value,
        skillLevels: characterSkillLevels,
        scenarios: scenarios
    };

    const jsonStr = JSON.stringify(formData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = (formData.charName || 'character') + '.json';
    a.click();
    URL.revokeObjectURL(url);
}

async function loadCharacterFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async function(e) {
        try {
            const data = JSON.parse(e.target.result);
            document.getElementById('charName').value = data.charName || '';
            const loadedMain = data.mainClass || null;
            const loadedSub = data.subClass || '－';
            characterSkillLevels = data.skillLevels || {};
            initClassSelectors(loadedMain, loadedSub);
            await updateSkillSections();
            document.getElementById('hp').value = data.hp || '1';
            document.getElementById('tp').value = data.tp || '1';
            document.getElementById('fp').value = data.fp || '1';
            document.getElementById('charBackground').value = data.charBackground || '';

            const list = document.getElementById('scenarioList');
            list.innerHTML = '';
            if (data.scenarios && data.scenarios.length > 0) {
                data.scenarios.forEach(sc => addScenarioField(sc));
            } else {
                addScenarioField();
            }
            recalculateLevelAndExp();
            alert('データを正常に読み込みました！');
        } catch (err) {
            alert('ファイルの読み込みに失敗しました（データ形式が異なります）');
        }
    };
    reader.readAsText(file);
}

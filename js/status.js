// 経験点とレベルの閾値データ (Lv1〜15)
const expTable = [
{ level: 1, cumulative: 0 }, { level: 2, cumulative: 15 }, { level: 3, cumulative: 35 },
{ level: 4, cumulative: 60 }, { level: 5, cumulative: 90 }, { level: 6, cumulative: 125 },
{ level: 7, cumulative: 165 }, { level: 8, cumulative: 210 }, { level: 9, cumulative: 260 },
{ level: 10, cumulative: 315 }, { level: 11, cumulative: 375 }, { level: 12, cumulative: 440 },
{ level: 13, cumulative: 510 }, { level: 14, cumulative: 585 }, { level: 15, cumulative: 665 }
];

// クラスのセレクトボックスを初期化・更新する
function initClassSelectors(selectedMain = null, selectedSub = "－") {
    const mainSelect = document.getElementById('mainClass');
    if (!mainSelect) return;
    mainSelect.innerHTML = '';
    const classNames = Object.keys(classData);
    if (classNames.length === 0) return;
    const defaultMain = selectedMain || classNames[0];
    classNames.forEach(cls => {
        const opt = document.createElement('option');
        opt.value = cls;
        opt.textContent = cls;
        if (cls === defaultMain) opt.selected = true;
        mainSelect.appendChild(opt);
    });
    updateSubClassOptions(selectedSub);
}

// メイン・サブクラスの適正情報を画面に反映する
function updateClassInfo() {
    const mainSelect = document.getElementById('mainClass');
    const subSelect = document.getElementById('subClass');
    if (!mainSelect) return;

    const currentMain = mainSelect.value;
    const currentSub = subSelect ? subSelect.value : "－";

    const mainInfo = classData[currentMain] || { pos: "-", type: "-" };
    const subInfo = classData[currentSub] || { pos: "-", type: "-" };

    const mainPosEl = document.getElementById('mainInfoPosition');
    const mainTypeEl = document.getElementById('mainInfoType');
    const subPosEl = document.getElementById('subInfoPosition');
    const subTypeEl = document.getElementById('subInfoType');

    if (mainPosEl) mainPosEl.textContent = mainInfo.pos;
    if (mainTypeEl) mainTypeEl.textContent = mainInfo.type;
    if (subPosEl) subPosEl.textContent = subInfo.pos;
    if (subTypeEl) subTypeEl.textContent = subInfo.type;
}

// メインクラス変更時にサブクラスの選択肢を更新する
function updateSubClassOptions(preferredSub = null) {
    const mainSelect = document.getElementById('mainClass');
    const subSelect = document.getElementById('subClass');
    if (!mainSelect || !subSelect) return;
    const currentMain = mainSelect.value;
    const currentSub = preferredSub !== null ? preferredSub : subSelect.value;
    subSelect.innerHTML = '';

    const noneOpt = document.createElement('option');
    noneOpt.value = "－";
    noneOpt.textContent = "－";
    subSelect.appendChild(noneOpt);

    Object.keys(classData).forEach(cls => {
        if (cls !== currentMain) {
            const opt = document.createElement('option');
            opt.value = cls;
            opt.textContent = cls;
            subSelect.appendChild(opt);
        }
    });

    const match = Array.from(subSelect.options).some(opt => opt.value === currentSub);
    subSelect.value = match ? currentSub : "－";
    updateClassInfo();
    updatePreview();
}

async function onMainClassChange() {
    if (document.querySelector('.class-skill-level')) {
        characterSkillLevels = getCurrentSkillLevels();
    }
    updateSubClassOptions();
    updateEquipmentOptions();
    updateWeaponEffectDisplay();
    await updateSkillSections();
}

async function onSubClassChange() {
    if (document.querySelector('.class-skill-level')) {
        characterSkillLevels = getCurrentSkillLevels();
    }
    updateClassInfo();
    updateEquipmentOptions();
    await updateSkillSections();
    updatePreview();
}


// レベルと次のレベルまでの必要経験点を算出する
function recalculateLevelAndExp() {
    let totalExp = 0;
    document.querySelectorAll('.sc-exp').forEach(input => {
        totalExp += parseInt(input.value) || 0;
    });

    let currentLevel = 1;
    let nextCumulative = expTable[expTable.length - 1].cumulative;

    for (let i = 0; i < expTable.length; i++) {
        if (totalExp >= expTable[i].cumulative) {
            currentLevel = expTable[i].level;
            nextCumulative = (i + 1 < expTable.length) ? expTable[i + 1].cumulative : expTable[i].cumulative;
        } else {
            break;
        }
    }

    const needed = (currentLevel >= expTable[expTable.length - 1].level) ? 0 : (nextCumulative - totalExp);
    const cumEl = document.getElementById('cumulativeExp');
    const nxtEl = document.getElementById('nextExpNeeded');
    const lvlEl = document.getElementById('charLevel');
    if (cumEl) cumEl.value = totalExp;
    if (nxtEl) nxtEl.value = needed;
    if (lvlEl) lvlEl.value = currentLevel;
    recalculateBonuses();
    updatePreview();
    updateWeaponEffectDisplay();
}

// 能力値ボーナスおよびHP・TPの自動計算関数
function recalculateBonuses() {
    const stats = ['str', 'tec', 'vit', 'agi', 'luc'];

    // 1. 各能力値のボーナスダイス（0.2倍 / 5で割った切り捨て）を計算
    stats.forEach(stat => {
        const valInput = document.getElementById(stat);
        const bonusInput = document.getElementById(stat + 'Bonus');
        if (valInput && bonusInput) {
            const val = parseInt(valInput.value) || 0;
            bonusInput.value = Math.floor(val * 0.2);
        }
    });

    // 2. レベル、VITボーナス、TECボーナスを取得
    const level = parseInt(document.getElementById('charLevel')?.value) || 1;
    const vitBonus = parseInt(document.getElementById('vitBonus')?.value) || 0;
    const tecBonus = parseInt(document.getElementById('tecBonus')?.value) || 0;

    // 3. HP・TPの計算
    const calcHp = (vitBonus * 2) + level + 5;
    const calcTp = tecBonus + level + 3;

    const hpInput = document.getElementById('hp');
    const tpInput = document.getElementById('tp');

    if (hpInput) hpInput.value = calcHp;
    if (tpInput) tpInput.value = calcTp;

    // プレビューの更新
    if (typeof updatePreview === 'function') {
        updatePreview();
    }
}

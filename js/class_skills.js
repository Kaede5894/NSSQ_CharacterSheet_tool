/* クラススキル */
let classSkillCache = {};
let characterSkillLevels = {};
let skillRenderVersion = 0;

const classSkillFileMap = {
    1:  "skills/classes/01_PrincePrincess.json",
    2:  "skills/classes/02_SwordMan.json",
    3:  "skills/classes/03_Ranger.json",
    4:  "skills/classes/04_Paladin.json",
    5:  "skills/classes/05_DarkHunter.json",
    6:  "skills/classes/06_Medic.json",
    7:  "skills/classes/07_Alchemist.json",
    8:  "skills/classes/08_Bard.json",
    9:  "skills/classes/09_Bushido.json",
    10: "skills/classes/10_CurseMaker.json",
    11: "skills/classes/11_Gunner.json",
    12: "skills/classes/12_DoctorMagus.json",
    13: "skills/classes/13_Warrior.json",
    14: "skills/classes/14_Phalanx.json",
    15: "skills/classes/15_Pirates.json",
    16: "skills/classes/16_Shinobi.json",
    17: "skills/classes/17_Monk.json",
    18: "skills/classes/18_Zodiac.json",
    19: "skills/classes/19_BeastKing.json",
    20: "skills/classes/20_Barista.json",
    21: "skills/classes/21_Farmer.json",
    22: "skills/classes/22_Shogun.json",
    23: "skills/classes/23_NightSeeker.json",
    24: "skills/classes/24_Fortress.json",
    25: "skills/classes/25_Sniper.json",
    26: "skills/classes/26_RuneMaster.json",
    27: "skills/classes/27_Danser.json",
    28: "skills/classes/28_Mystic.json",
    29: "skills/classes/29_Mononofu.json",
    30: "skills/classes/30_Imperial.json",
    31: "skills/classes/31_Highlander.json"
};

// クラス名からクラススキルJSONを読み込む
async function loadClassSkills(className) {
    const classInfo = classData[className];
    if (!classInfo) return [];
    const classId = Number(classInfo.classId);
    const filePath = classSkillFileMap[classId];
    if (!filePath) {
        console.error(`クラスID ${classId} のスキルJSONが見つかりません`);
        return [];
    }
    // 読み込み済みならキャッシュを返す
    if (classSkillCache[classId]) {
        return classSkillCache[classId];
    }
    try {
        const response = await fetch(filePath);
        if (!response.ok) {
            throw new Error(`HTTPエラー: ${response.status}`);
        }
        const data = await response.json();
        classSkillCache[classId] = data.skills || [];
        return classSkillCache[classId];
    } catch (error) {
        console.error(
            `${className}のクラススキル読み込みエラー:`,
            error
        );
        return [];
    }
}

// スキル名（《》込み）から現在の取得レベルを返す
function getCurrentSkillLevel(skillName) {
    return Number(characterSkillLevels[skillName]) || 0;
}

// 画面上のクラススキル入力欄から「スキル名 -> 最大レベル」のマップを作る
function getCurrentSkillLevels() {
    const levels = {};
    document.querySelectorAll('.class-skill-level').forEach(input => {
        const name = input.dataset.skillName;
        if (!name) return;
        const value = input.dataset.autoAcquired === 'true'
            ? 1
            : (parseInt(input.value, 10) || 0);
        levels[name] = Math.max(levels[name] || 0, value);
    });
    return levels;
}

// prerequisites（{name,sl} 単体 / {type, conditions}）を levels マップで判定する
function prerequisitesMetWithLevels(prerequisites, levels) {
    if (!prerequisites) return true;
    if (prerequisites.name) {
        return (Number(levels[prerequisites.name]) || 0) >= (Number(prerequisites.sl) || 0);
    }
    const conditions = prerequisites.conditions || [];
    if (prerequisites.type === "OR") {
        return conditions.some(c => prerequisitesMetWithLevels(c, levels));
    }
    return conditions.every(c => prerequisitesMetWithLevels(c, levels));
}


// 前提スキルの条件を判定する
function checkSkillPrerequisites(prerequisites) {
    return prerequisitesMetWithLevels(prerequisites, characterSkillLevels);
}


// クラススキルを指定した表示エリアに描画する
function renderClassSkills(containerId, className, role, mainSkills = []) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';
    if (!className || className === '－') return;

    const renderVersion = skillRenderVersion;
    const mainSkillNames = new Set(mainSkills.map(skill => skill.name));

    loadClassSkills(className).then(skills => {
        if (renderVersion !== skillRenderVersion) return;
        container.innerHTML = '';
        if (!skills || skills.length === 0) {
            container.textContent = 'クラススキルがありません。';
            return;
        }
        skills.forEach(skill => {
            const maxSl = role === 'main' ? Number(skill.max_sl_main) : Number(skill.max_sl_sub);
            const isUniqueSkill = String(skill.name || '').startsWith('《★');
            const duplicatedWithMain = role === 'sub' && mainSkillNames.has(skill.name);

            const skillBox = document.createElement('div');
            skillBox.className = 'class-skill-item';

            const header = document.createElement('div');
            header.className = 'class-skill-header';
            const nameDiv = document.createElement('div');
            nameDiv.className = 'class-skill-name';
            nameDiv.textContent = skill.name || '';
            const levelDiv = document.createElement('div');
            const levelInput = document.createElement('input');
            levelInput.type = 'number';
            levelInput.className = 'class-skill-level';
            levelInput.style.width = '80px';
            levelInput.dataset.skillName = skill.name || '';
            levelInput.dataset.role = role;
            levelInput.min = '0';
            levelInput.step = '1';
            levelInput.dataset.prerequisites = JSON.stringify(skill.prerequisites || null);
            levelDiv.appendChild(levelInput);
            header.appendChild(nameDiv);
            header.appendChild(levelDiv);
            skillBox.appendChild(header);

            const meta = document.createElement('div');
            meta.className = 'class-skill-meta';
            meta.textContent =
                `[武器] ${skill.weapon || '-'} ｜ ` +
                `[部位] ${skill.part || '-'} ｜ ` +
                `[分類] ${skill.category || '-'} ｜ ` +
                `[タイミング] ${skill.timing || '-'} ｜ ` +
                `[射程] ${skill.range || '-'} ｜ ` +
                `[対象] ${skill.target || '-'} ｜ ` +
                `[コスト] ${skill.cost || '-'}`;
            skillBox.appendChild(meta);

            const description = document.createElement('div');
            description.className = 'class-skill-description';
            description.textContent = skill.description || '';
            skillBox.appendChild(description);

            const status = document.createElement('div');
            status.className = 'class-skill-status';
            skillBox.appendChild(status);

            if (role === 'main' && isUniqueSkill && maxSl === -1) {
                levelInput.value = '1';
                levelInput.disabled = true;
                levelInput.dataset.autoAcquired = 'true';
                status.textContent = '自動取得';
            } else if (role === 'sub' && isUniqueSkill) {
                levelInput.value = '0';
                levelInput.disabled = true;
                skillBox.classList.add('inactive');
                status.textContent = '※固有スキルのため、サブクラスでは取得不可';
            } else if (duplicatedWithMain) {
                levelInput.value = '0';
                levelInput.disabled = true;
                skillBox.classList.add('inactive');
                status.textContent = '※メインクラスと重複するため取得不可';
            } else if (!Number.isFinite(maxSl) || maxSl <= 0) {
                levelInput.value = '0';
                levelInput.disabled = true;
                skillBox.classList.add('inactive');
                status.textContent = '※このスキルはこのクラス枠では取得不可';
            } else {
                const savedLevel = Number(characterSkillLevels[skill.name]) || 0;
                levelInput.max = String(maxSl);
                levelInput.value = String(Math.min(savedLevel, maxSl));
                levelInput.addEventListener('input', () => {
                    let value = parseInt(levelInput.value, 10);
                    if (isNaN(value)) value = 0;
                    value = Math.max(0, Math.min(maxSl, value));
                    levelInput.value = String(value);
                    characterSkillLevels = getCurrentSkillLevels();
                    updateClassSkillStates();
                    updatePreview();
                });
            }
            container.appendChild(skillBox);
        });
        updateClassSkillStates();
    });
}

// 前提条件によって入力欄を有効/無効にする
function updateClassSkillStates() {
    const levels = getCurrentSkillLevels();
    // 描画直後など入力欄がない場合は保存済みレベルで判定する
    const effectiveLevels = Object.keys(levels).length > 0 ? levels : characterSkillLevels;
    document.querySelectorAll('.class-skill-item').forEach(skillBox => {
        const input = skillBox.querySelector('.class-skill-level');
        const status = skillBox.querySelector('.class-skill-status');
        if (!input || !status) return;
        if (input.dataset.autoAcquired === 'true') {
            input.disabled = true;
            skillBox.classList.remove('inactive');
            status.textContent = '自動取得';
            return;
        }
        if (input.disabled && (
            status.textContent.includes('固有スキル') ||
            status.textContent.includes('重複') ||
            status.textContent.includes('このスキル')
        )) {
            return;
        }
        let prerequisites = null;
        try { prerequisites = JSON.parse(input.dataset.prerequisites || 'null'); } catch (e) { prerequisites = null; }
        const met = prerequisitesMetWithLevels(prerequisites, effectiveLevels);
        if (!met) {
            input.value = '0';
            input.disabled = true;
            skillBox.classList.add('inactive');
            status.textContent = '※前提条件を満たしていないため取得不可';
        } else {
            input.disabled = false;
            skillBox.classList.remove('inactive');
            status.textContent = '';
        }
    });
}

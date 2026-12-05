// コモンスキルデータ
let commonSkillData = [];

// コモンスキルをJSONから読み込む
async function loadCommonSkills() {
    try {
        const response = await fetch('skills/common_skills.json');
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        commonSkillData = data.skills || [];

        renderCommonSkills();
    } catch (error) {
        console.error('コモンスキルの読み込みに失敗しました:', error);

        const container = document.getElementById('commonSkills');
        if (container) {
            container.textContent = 'コモンスキルの読み込みに失敗しました。';
        }
    }
}

// コモンスキルを画面に表示（クラススキルと同等の表示形式）
function renderCommonSkills() {
    const container = document.getElementById('commonSkills');
    if (!container) return;

    container.innerHTML = '';

    commonSkillData.forEach((skill, index) => {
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
        levelInput.className = 'class-skill-level common-skill-level';
        levelInput.dataset.skillIndex = String(index);
        levelInput.min = '0';
        levelInput.max = '1';
        levelInput.step = '1';
        levelInput.value = '0';
        levelInput.addEventListener('input', () => {
            validateSkillLevel(levelInput);
            updatePreview();
        });

        levelDiv.appendChild(levelInput);

        header.appendChild(nameDiv);
        header.appendChild(levelDiv);

        skillBox.appendChild(header);

        const meta = document.createElement('div');
        meta.className = 'class-skill-meta';
        meta.textContent =
            `[対象] ${skill.target || '-'}`;

        skillBox.appendChild(meta);

        const description = document.createElement('div');
        description.className = 'class-skill-description';
        description.textContent = skill.description || '';

        skillBox.appendChild(description);

        container.appendChild(skillBox);
    });
}

// スキルレベルを0～1の整数に制限
function validateSkillLevel(input) {
    let value = parseInt(input.value, 10);

    if (isNaN(value)) {
        value = 0;
    }

    value = Math.max(0, Math.min(1, value));
    input.value = value;
}
        
async function updateSkillSections() {
    const mainSelect = document.getElementById('mainClass');
    const subSelect = document.getElementById('subClass');
    const subSection = document.getElementById('skillSubSection');
    if (!mainSelect || !subSelect || !subSection) return;
    const currentVersion = ++skillRenderVersion;
    const currentMain = mainSelect.value;
    const currentSub = subSelect.value;
    subSection.style.display = currentSub === '－' ? 'none' : '';
    const mainSkills = await loadClassSkills(currentMain);
    if (currentVersion !== skillRenderVersion) return;
    if (currentSub !== '－') {
        await loadClassSkills(currentSub);
        if (currentVersion !== skillRenderVersion) return;
    }
    renderClassSkills('mainClassSkills', currentMain, 'main', mainSkills);
    if (currentSub !== '－') {
        renderClassSkills('subClassSkills', currentSub, 'sub', mainSkills);
    } else {
        const subContainer = document.getElementById('subClassSkills');
        if (subContainer) subContainer.innerHTML = '';
    }
}

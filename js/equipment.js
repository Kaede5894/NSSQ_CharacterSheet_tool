// レアリティのドロップダウン（1〜15）を生成する共通関数
function initRaritySelect(selectId) {
    const select = document.getElementById(selectId);
    if (!select) return;
    const currentValue = select.value;
    select.innerHTML = '<option value="">-</option>';
    for (let i = 1; i <= 15; i++) {
        const opt = document.createElement('option');
        opt.value = i;
        opt.textContent = i;
        select.appendChild(opt);
    }
    if (currentValue) select.value = currentValue;
}

// メイン職業に合わせて装備の選択肢を動的に更新する関数
function updateEquipmentOptions() {
    const mainSelect = document.getElementById('mainClass');
    const subSelect = document.getElementById('subClass');
    const weaponSelect = document.getElementById('equipWeapon');
    const armorSelect = document.getElementById('equipArmor');
    const otherSelect = document.getElementById('equipOther');

    if (!mainSelect || !subSelect || !weaponSelect || !armorSelect || !otherSelect) return;

    // レアリティ選択肢（1〜15）
    initRaritySelect('equipWeaponRarity');
    initRaritySelect('equipArmorRarity');
    initRaritySelect('equipOtherRarity');

    const currentMain = mainSelect.value;
    const currentSub = subSelect.value;

    const mainClassInfo = classData[currentMain] || { weapons: [], armors: [] };
    const subClassInfo = classData[currentSub] || { weapons: [], armors: [] };

    // ========================================
    // 1. 武器：メイン＋サブの和集合
    // ========================================
    const availableWeapons = [
    ...new Set([
    ...(mainClassInfo.weapons || []),
    ...(subClassInfo.weapons || [])
    ])
    ];

    weaponSelect.innerHTML = '<option value="">(なし)</option>';

    equipData.weapons.forEach(w => {
        if (availableWeapons.includes(w.name)) {
            const opt = document.createElement('option');
            opt.value = w.name;
            opt.textContent = `${w.name} (${w.element}/${w.range})`;
            weaponSelect.appendChild(opt);
        }
    });

    // ========================================
    // 2. 防具：メインクラスのみ
    // ========================================
    const availableArmors = mainClassInfo.armors || [];

    armorSelect.innerHTML = '<option value="">(なし)</option>';

    equipData.armor.forEach(a => {
        if (a.name !== '盾' && availableArmors.includes(a.name)) {
            const opt = document.createElement('option');
            opt.value = a.name;
            opt.textContent = a.name;
            armorSelect.appendChild(opt);
        }
    });

    // ========================================
    // 3. その他：メイン or サブで盾が装備可能なら盾を追加
    // ========================================
    otherSelect.innerHTML = '<option value="">(なし)</option>';

    const canUseShield =
    (mainClassInfo.armors || []).includes('盾') ||
    (subClassInfo.armors || []).includes('盾');

    if (canUseShield) {
        const shieldOpt = document.createElement('option');
        shieldOpt.value = '盾';
        shieldOpt.textContent = '[防具] 盾';
        otherSelect.appendChild(shieldOpt);
    }

    // 装飾品
    equipData.accessories.forEach(acc => {
        const opt = document.createElement('option');
        opt.value = acc.name;
        opt.textContent = `[装飾] ${acc.name} (${acc.effect})`;
        otherSelect.appendChild(opt);
    });

    // 装備表示を更新
    updateWeaponEffectDisplay();
}

// 物理・属性攻撃力の計算（BaseStat × Multiplier + Offset）
function calcAtkValue(atkObj, level, rarity) {
    if (!atkObj) return 0;

    let baseVal = 0;
    if (atkObj.base_stat === 'Lv') {
        baseVal = level;
    } else if (atkObj.base_stat === 'R') {
        baseVal = rarity;
    }
    return (baseVal * atkObj.multiplier) + atkObj.offset;
}

// 武器変更・レアリティ変更・レベル変更時に呼ばれる関数
function onWeaponChange() {
    updateWeaponEffectDisplay();
    if (typeof updatePreview === 'function') {
        updatePreview();
    }
}

// 武器の効果・ステータステキストを表示する処理
function updateWeaponEffectDisplay() {
    const selectedName = document.getElementById('equipWeapon').value;
    const rarity = parseInt(document.getElementById('equipWeaponRarity').value) || 1;
    const level = parseInt(document.getElementById('charLevel').value) || 1;
    const effectEl = document.getElementById('equipWeaponEffect');

    if (!selectedName || !equipData || !equipData.weapons) {
        effectEl.textContent = '効果: なし';
        return;
    }

    const weapon = equipData.weapons.find(w => w.name === selectedName);
    if (!weapon) {
        effectEl.textContent = '効果: なし';
        return;
    }

    // 1. 物理攻撃力の計算
    const physAtkVal = calcAtkValue(weapon.phys_atk, level, rarity);
    const physAtkStr = weapon.phys_atk
    ? `${physAtkVal} (${weapon.phys_atk.base_stat}×${weapon.phys_atk.multiplier}+${weapon.phys_atk.offset})`
    : '-';

    // 2. 属性攻撃力の計算
    const elemAtkVal = calcAtkValue(weapon.elem_atk, level, rarity);
    const elemAtkStr = weapon.elem_atk
    ? `${elemAtkVal} (${weapon.elem_atk.base_stat}×${weapon.elem_atk.multiplier}+${weapon.elem_atk.offset})`
    : '-';

    // 3. 価格の計算 (レアリティの2乗 × price_multiplier)
    const priceVal = (rarity * rarity) * (weapon.price_multiplier || 0);

    // 4. 対応素材の整形
    const materialsStr = weapon.materials && weapon.materials.length > 0
    ? weapon.materials.join('/')
    : '-';

    // HTMLに反映
    effectEl.innerHTML = `
    <strong>[分類]</strong> ${weapon.type || '-'} |
    <strong>[射程]</strong> ${weapon.range || '-'} |
    <strong>[属性]</strong> ${weapon.element || '-'} |
    <strong>[物命]</strong> ${weapon.phys_acc >= 0 ? '+' + weapon.phys_acc : weapon.phys_acc} |
    <strong>[属命]</strong> ${weapon.elem_acc >= 0 ? '+' + weapon.elem_acc : weapon.elem_acc} |
    <strong>[速度]</strong> ${weapon.speed >= 0 ? '+' + weapon.speed : weapon.speed}<br>
    <strong>[物攻]</strong> ${physAtkStr} |
    <strong>[属攻]</strong> ${elemAtkStr} |
    <strong>[価格]</strong> ${priceVal} en |
    <strong>[素材]</strong> ${materialsStr}
  `;
}

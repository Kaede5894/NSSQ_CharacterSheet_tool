// グローバル変数にクラスデータと装備データを保持
let classData = {};
let equipData = { weapons: [], armor: [], accessories: [] };

// nssq_classes.json と nssq_equipments.json を両方取得するよう拡張
async function loadClassData() {
    try {
        const [classRes, equipRes] = await Promise.all([
        fetch('nssq_classes.json'),
        fetch('nssq_equipments.json')
        ]);
        if (!classRes.ok || !equipRes.ok) throw new Error('データ取得に失敗しました');
        const classList = await classRes.json();
        equipData = await equipRes.json();
        classData = {};
        classList.forEach(item => {
            let pos = "-";
            let type = "-";
            if (item.position_type) {
                const parts = item.position_type.split(/[／/]/);
                pos = parts[0] || "-";
                type = parts[1] || "-";
            }
            classData[item.class_name] = {
                classId: item.class_id,
                pos,
                type,
                weapons: item.weapons || [],
                armors: item.armors || []
            };
        });
        initClassSelectors();
        updateEquipmentOptions(); // 装備選択肢の初期化
        await updateSkillSections();
    } catch (error) {
        console.error('データの読み込みエラー:', error);
    }
}

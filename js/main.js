// 画面ロード完了時の初期化
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('#charName, #hp, #tp').forEach(el => {
        el.addEventListener('input', updatePreview);
        el.addEventListener('change', updatePreview);
    });
    loadClassData();
    loadCommonSkills();
    addScenarioField();
});

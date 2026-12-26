// Labels used in Challenger's navigation and the two match choices.
(() => {
  const labels = [
    ['Level', 'レベル', '等级'],
    ['ZXQ0QXZ× Fate in every zone', '全ゾーンの運命値がZXQ0QXZ倍', '所有区域的命运值为原来的 ZXQ0QXZ 倍'],
    ['Current Rank', '現在のランク', '当前段位'],
    ['Ranked Human', '対人ランク戦', '真人排位赛'],
    ['AI Challenge', 'AIチャレンジ', 'AI 挑战'],
    ['Division Progress', '昇格までの進捗', '段位进度'],
    ['Your Standing', 'あなたの順位', '我的排名'],
    ['Division', '部門', '段位'],
    ['Global', '世界', '全球'],
    ['Top rank reached', '最高ランクに到達', '已达最高段位'],
    ['ZXQ0QXZ% wins', '勝率 ZXQ0QXZ%', '胜率 ZXQ0QXZ%'],
    ['ZXQ0QXZW / ZXQ1QXZL', 'ZXQ0QXZ勝 / ZXQ1QXZ敗', 'ZXQ0QXZ胜 / ZXQ1QXZ负'],
    ['ZXQ0QXZ players', 'ZXQ0QXZ人', 'ZXQ0QXZ人'],
    ['1 player', '1人', '1人'],
    ['No players in this division.', 'この部門にはまだプレイヤーがいません。', '此段位暂无玩家。'],
    ['Leaderboard is empty.', 'ランキングはまだ空です。', '排行榜暂无玩家。'],
    ['ZXQ0QXZ ELO to ZXQ1QXZ', 'ZXQ1QXZまであとZXQ0QXZ ELO', '距ZXQ1QXZ还差 ZXQ0QXZ ELO'],
    ['Your Challenger ELO', 'チャレンジャーのレーティング', '挑战者积分'],
    ['Face another player and climb the ladder.', '他のプレイヤーと対戦して上位を目指そう。', '与其他玩家对战，提升排名。'],
    ['Take on a random AI opponent.', 'ランダムに選ばれたAIと対戦しよう。', '挑战随机 AI 对手。']
  ];
  for(const [en, ja, zh] of labels) {
    window.FateJapaneseContent?.push([en, ja]);
    window.FateChineseContent?.push([en, zh]);
  }
})();

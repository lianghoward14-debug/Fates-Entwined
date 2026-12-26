(() => {
  const labels = [
    ['Deck rules','デッキ構築のルール','组牌规则'],
    ['Deck options','デッキの設定','牌组设置'],
    ['All Cards','全カード','全部卡牌'],
    ['All affiliations','全所属','全部阵营'],
    ['All rarities','全レア度','全部稀有度'],
    ['Search cards','カードを検索','搜索卡牌'],
    ['Card number','カード番号順','卡牌编号'],
    ['Name A–Z','名前順','名称排序'],
    ['Highest Fate','運命値の高い順','命运值降序'],
    ['Lowest cost','コストの低い順','费用升序'],
    ['Previous page','前のページ','上一页'],
    ['Next page','次のページ','下一页'],
    ['Reset filters','絞り込みを解除','重置筛选'],
    ['No matching cards.','条件に合うカードはありません。','没有符合条件的卡牌。'],
    ['Your deck is empty.','デッキは空です。','牌组为空。'],
    ['Open booster packs to unlock cards.','パックを開封してカードを入手しましょう。','打开卡包以获得卡牌。'],
    ['ZXQ0QXZ / ZXQ1QXZ in deck','デッキ内 ZXQ0QXZ / ZXQ1QXZ','已加入 ZXQ0QXZ / ZXQ1QXZ'],
    ['Overwrite Preset','プリセットを上書き','覆盖预设'],
    ['Save as Preset','プリセットとして保存','保存为预设'],
    ['Deck size','デッキ枚数','牌组张数'],
    ['Exactly 40 cards','ちょうど40枚','必须为40张'],
    ['Copies of each card','同じカードの枚数','同名卡牌'],
    ['Up to 3','3枚まで','最多3张'],
    ['Star cards','スターカード','星级卡牌'],
    ['Up to 1 per deck','デッキに1枚まで','每副牌组最多1张'],
    ['Only cards in your collection can be added.','所持しているカードのみ追加できます。','只能加入已拥有的卡牌。'],
    ['Card controls','カードの操作','卡牌操作'],
    ['Click a card to preview it on the left. Click it again to open Card Information.','カードをクリックすると左側にプレビューが表示されます。もう一度クリックするとカード情報が開きます。','单击卡牌可在左侧预览，再次单击该卡牌可打开卡牌信息。'],
    ['Right-click a card to add it, or right-click a deck entry to remove it.','カードを右クリックするとデッキに追加され、デッキ内のカードを右クリックすると取り除かれます。','右键单击卡牌可将其加入牌组，右键单击牌组中的卡牌可将其移除。']
  ];
  for (const [en,ja,zh] of labels) {
    window.FateJapaneseContent?.push([en,ja]);
    window.FateChineseContent?.push([en,zh]);
  }
})();

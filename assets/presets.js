// 录入用的预设清单。都是「建议项」：不在清单里的厂商可以直接手输，不会被拦住。
// 改这个文件就能增删预设，不用动其它代码。
// 清单来源见 docs/brands-airliners.md 与 docs/brands-military.md（2026-12-31 核查）。
// 只收压铸（合金）成品；塑料卡扣式（Hogan Wings、Wooster、Flight Miniatures、Skymarks 等）
// 和树脂打印（3D Design Deck）没有放进预设，需要时自己加到对应分组即可。
window.PMA_PRESETS = {
  categories: [
    { id: 'airliner', name: '客机' },
    { id: 'military', name: '军机' },
    { id: 'other', name: '其他' }
  ],
  scales: ['1:72', '1:48', '1:200', '1:400', '1:500', '1:100', '1:144', '1:250', '1:350', '1:32', '1:24'],
  brands: {
    // 客机：先是主流在产，再是停产 / 小众（老藏品很常见）
    airliner: [
      'GeminiJets',        // 双子座喷气机，1:400 / 1:200(Gemini200)
      'JC Wings',
      'NG Models',
      'Phoenix Models',
      'Aviation400',
      'Herpa',             // 1:500 压铸主力，另有塑料 SnapFit 线
      'Panda Model',       // 熊猫模型
      'HX Models / YY Wings',
      'SQ Wings',
      'AeroClassics',
      'InFlight200',
      'Patriot Models',
      'AeroPolaris',       // 北极星，前身 HYJL Wings
      'Kylin Model',       // 麒麟模型
      'YU Model',          // 宇嘉精工
      'C Model',
      'Creating Dream Wings',
      'Z2 Models',
      'V1:400',
      'ARD',
      'Jet-X',
      'JFox',
      'Apollo',
      'Limox Wings',
      'NAMELESS',
      // —— 以下为停产 / 小众 ——
      'Magic Model',       // 魔术模型，已停产
      'Big Bird',          // 大鸟，已停产（有复活品牌）
      'Netmodels',
      'Sky400',
      'Dragon Wings',
      'Western Models',
      'StarJets',
      'Sky500',
      'Aero500',
      'Inflight500',
      'AeroClassics500',
      'Witty',
      'Blue Box',
      'Green Box',
      'C&C'
    ],
    // 军机：主流在产 → 停产 / 小众 → 塑料拼装（不收拼装模型的话，删掉最后一组即可）
    military: [
      'Hobby Master',
      'Calibre Wings',
      'JC Wings',
      'GeminiJets',        // 1:200 军民兼有；1:400 GeminiMACS 军机线
      'InFlight200',
      'Herpa',
      'Corgi Aviation Archive',
      'Oxford Diecast',
      'Daron Postage Stamp',
      'AVIC',              // 中航工业官方授权款
      'AF1',
      'Craft Studio',
      'ZY Toys',           // 忠钰玩具，1:400 军机 / 运输机
      'Forces of Valor',
      // —— 以下为停产 / 小众 ——
      'Century Wings',     // 已停产（2025-12 宣布终止生产）
      'Witty Wings / Sky Guardians',
      'Dragon Wings',
      'Atlas Editions',
      'Motormax / Altaya Sky Wings',
      '21st Century Toys',
      'Falcon Models',
      'Terebo',
      // —— 以下为塑料拼装模型厂商 ——
      'Tamiya',            // 田宫
      'Trumpeter',         // 小号手
      'Academy',           // 爱德美
      'Meng',              // 梦模型
      'Revell',            // 威望
      'Airfix',
      'Italeri',
      'Hasegawa',          // 长谷川
      'Hobby Boss',        // 中智
      'Eduard',            // 爱德华
      'Dragon'             // 港龙，2026-05 宣布退出拼装
    ],
    other: []
  }
};

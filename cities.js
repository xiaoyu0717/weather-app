// 中国省会及主要城市数据
const CHINA_CITIES = {
  // 直辖市
  "北京": { cityCode: "101010100", province: "北京", lat: 39.9042, lng: 116.4074 },
  "上海": { cityCode: "101020100", province: "上海", lat: 31.2304, lng: 121.4737 },
  "天津": { cityCode: "101030100", province: "天津", lat: 39.3434, lng: 117.3616 },
  "重庆": { cityCode: "101040100", province: "重庆", lat: 29.5647, lng: 106.5507 },
  
  // 省会城市
  "石家庄": { cityCode: "101090101", province: "河北", lat: 38.0428, lng: 114.5149 },
  "太原": { cityCode: "101100101", province: "山西", lat: 37.8706, lng: 112.5489 },
  "呼和浩特": { cityCode: "101080101", province: "内蒙古", lat: 40.8414, lng: 111.7519 },
  "沈阳": { cityCode: "101070101", province: "辽宁", lat: 41.8057, lng: 123.4315 },
  "长春": { cityCode: "101060101", province: "吉林", lat: 43.8171, lng: 125.3235 },
  "哈尔滨": { cityCode: "101050101", province: "黑龙江", lat: 45.8038, lng: 126.5349 },
  "南京": { cityCode: "101190101", province: "江苏", lat: 32.0603, lng: 118.7969 },
  "杭州": { cityCode: "101210101", province: "浙江", lat: 30.2741, lng: 120.1551 },
  "合肥": { cityCode: "101220101", province: "安徽", lat: 31.8206, lng: 117.2272 },
  "福州": { cityCode: "101230101", province: "福建", lat: 26.0745, lng: 119.2965 },
  "南昌": { cityCode: "101240101", province: "江西", lat: 28.6820, lng: 115.8579 },
  "济南": { cityCode: "101120101", province: "山东", lat: 36.6512, lng: 117.1201 },
  "郑州": { cityCode: "101180101", province: "河南", lat: 34.7466, lng: 113.6254 },
  "武汉": { cityCode: "101200101", province: "湖北", lat: 30.5928, lng: 114.3055 },
  "长沙": { cityCode: "101250101", province: "湖南", lat: 28.2282, lng: 112.9388 },
  "广州": { cityCode: "101280101", province: "广东", lat: 23.1291, lng: 113.2644 },
  "南宁": { cityCode: "101300101", province: "广西", lat: 22.8170, lng: 108.3669 },
  "海口": { cityCode: "101310101", province: "海南", lat: 20.0444, lng: 110.1999 },
  "成都": { cityCode: "101270101", province: "四川", lat: 30.6598, lng: 104.0657 },
  "贵阳": { cityCode: "101260101", province: "贵州", lat: 26.6470, lng: 106.6302 },
  "昆明": { cityCode: "101290101", province: "云南", lat: 25.0389, lng: 102.7183 },
  "拉萨": { cityCode: "101140101", province: "西藏", lat: 29.6625, lng: 91.1146 },
  "西安": { cityCode: "101110101", province: "陕西", lat: 34.3416, lng: 108.9398 },
  "兰州": { cityCode: "101160101", province: "甘肃", lat: 36.0611, lng: 103.8343 },
  "西宁": { cityCode: "101150101", province: "青海", lat: 36.6171, lng: 101.7782 },
  "银川": { cityCode: "101170101", province: "宁夏", lat: 38.4872, lng: 106.2309 },
  "乌鲁木齐": { cityCode: "101130101", province: "新疆", lat: 43.7793, lng: 87.6177 },
  
  // 特别行政区
  "香港": { cityCode: "101320101", province: "香港", lat: 22.3193, lng: 114.1694 },
  "澳门": { cityCode: "101330101", province: "澳门", lat: 22.1987, lng: 113.5439 },
  
  // 重要城市补充
  "深圳": { cityCode: "101280601", province: "广东", lat: 22.5431, lng: 114.0579 },
  "青岛": { cityCode: "101120201", province: "山东", lat: 36.0986, lng: 120.3719 },
  "大连": { cityCode: "101070201", province: "辽宁", lat: 38.9140, lng: 121.6147 },
  "厦门": { cityCode: "101230201", province: "福建", lat: 24.4798, lng: 118.0819 },
  "宁波": { cityCode: "101210401", province: "浙江", lat: 29.8683, lng: 121.5440 },
  "苏州": { cityCode: "101190401", province: "江苏", lat: 31.2989, lng: 120.5853 },
  "无锡": { cityCode: "101190201", province: "江苏", lat: 31.4912, lng: 120.3124 }
};

// 城市搜索功能
function searchCities(keyword) {
  if (!keyword) return [];
  
  const results = [];
  const lowerKeyword = keyword.toLowerCase();
  
  for (const [cityName, cityData] of Object.entries(CHINA_CITIES)) {
    if (cityName.includes(keyword) || 
        cityData.province.includes(keyword) ||
        cityName.toLowerCase().includes(lowerKeyword)) {
      results.push({
        name: cityName,
        id: cityData.cityCode,     // 添加id字段兼容
        pinyin: _getPinyin(cityName),  // 添加拼音字段
        ...cityData
      });
    }
  }
  
  return results.slice(0, 10); // 限制返回结果数量
}

// 获取城市信息
function getCityInfo(cityName) {
  return CHINA_CITIES[cityName] || null;
}

// 获取所有城市列表
function getAllCities() {
  return Object.entries(CHINA_CITIES).map(([name, data]) => ({
    name,
    ...data
  }));
}

// 按省份分组
function getCitiesByProvince() {
  const grouped = {};
  for (const [cityName, cityData] of Object.entries(CHINA_CITIES)) {
    const province = cityData.province;
    if (!grouped[province]) {
      grouped[province] = [];
    }
    grouped[province].push({ name: cityName, ...cityData });
  }
  return grouped;
}

// 简单的拼音映射函数
function _getPinyin(cityName) {
  const pinyinMap = {
    '北京': 'beijing',
    '上海': 'shanghai', 
    '天津': 'tianjin',
    '重庆': 'chongqing',
    '石家庄': 'shijiazhuang',
    '太原': 'taiyuan',
    '呼和浩特': 'huhehaote',
    '沈阳': 'shenyang',
    '长春': 'changchun',
    '哈尔滨': 'haerbin',
    '南京': 'nanjing',
    '杭州': 'hangzhou',
    '合肥': 'hefei',
    '福州': 'fuzhou',
    '南昌': 'nanchang',
    '济南': 'jinan',
    '郑州': 'zhengzhou',
    '武汉': 'wuhan',
    '长沙': 'changsha',
    '广州': 'guangzhou',
    '南宁': 'nanning',
    '海口': 'haikou',
    '成都': 'chengdu',
    '贵阳': 'guiyang',
    '昆明': 'kunming',
    '拉萨': 'lasa',
    '西安': 'xian',
    '兰州': 'lanzhou',
    '西宁': 'xining',
    '银川': 'yinchuan',
    '乌鲁木齐': 'wulumuqi',
    '香港': 'xianggang',
    '澳门': 'aomen',
    '深圳': 'shenzhen',
    '青岛': 'qingdao',
    '大连': 'dalian',
    '厦门': 'xiamen',
    '宁波': 'ningbo',
    '苏州': 'suzhou',
    '无锡': 'wuxi'
  };
  return pinyinMap[cityName] || cityName.toLowerCase();
}

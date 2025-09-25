// 天气API管理类
class WeatherAPI {
  constructor() {
    // 和风天气API配置（使用用户专用API Host）
    this.qweatherConfig = {
      // 用户专用API Host
      baseUrl: 'https://n83yfqyc86.re.qweatherapi.com/v7',
      geoUrl: 'https://n83yfqyc86.re.qweatherapi.com/geo/v2',
      key: 'b70615025fe4493aab6a837f1c4c86d5', // API Key
      developerId: 'Q978F53EE7',
      timeout: 10000,
      // 使用专用host可以直连
      useProxy: false,
      proxyUrl: 'https://api.allorigins.win/get?url=',
      useHeaderAuth: true  // 使用X-QW-Api-Key认证（测试验证有效）
    };
    
    // OpenWeatherMap备用API配置
    this.openWeatherConfig = {
      baseUrl: 'https://api.openweathermap.org/data/2.5',
      key: 'YOUR_OPENWEATHER_API_KEY', // 需要用户自己申请
      timeout: 10000
    };
    
    // 缓存配置
    this.cacheExpiry = 30 * 60 * 1000; // 30分钟缓存
    this.cache = new Map();
    
    // API状态
    this.apiStatus = {
      qweather: true,
      openweather: true
    };
  }
  
  // 生成缓存key
  _getCacheKey(type, cityCode) {
    return `weather_${type}_${cityCode}`;
  }
  
  // 检查缓存
  _getFromCache(key) {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
      return cached.data;
    }
    return null;
  }
  
  // 保存到缓存
  _saveToCache(key, data) {
    this.cache.set(key, {
      data: data,
      timestamp: Date.now()
    });
  }
  
  // HTTP请求封装（支持官方认证格式 + CORS代理）
  async _request(url, timeout = 10000) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    try {
      let fetchUrl = url;
      let headers = {
        'Accept': 'application/json',
        'Accept-Encoding': 'gzip, deflate', // 官方文档推荐的Gzip支持
        'User-Agent': 'WeatherApp/1.0'
      };
      
      // 使用X-QW-Api-Key认证（测试验证有效）
      if (this.qweatherConfig.useHeaderAuth && this.qweatherConfig.key) {
        headers['X-QW-Api-Key'] = this.qweatherConfig.key;
      }
      
      // 如果启用代理，使用CORS代理服务
      if (this.qweatherConfig.useProxy) {
        fetchUrl = this.qweatherConfig.proxyUrl + encodeURIComponent(url);
        // 代理模式下，将认证信息编码到URL中而不是头部
        delete headers['X-QW-Api-Key'];
      }
      
      console.log('发送请求:', {
        url: fetchUrl,
        headers: headers,
        originalUrl: url
      });
      
      const response = await fetch(fetchUrl, {
        signal: controller.signal,
        headers: headers
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      // 先获取响应文本，然后尝试解析JSON
      const responseText = await response.text();
      console.log('原始响应文本:', responseText.substring(0, 200) + '...');
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (jsonError) {
        console.error('JSON解析失败:', jsonError.message);
        console.error('响应内容:', responseText);
        
        // 检查是否是CORS相关的响应
        if (responseText.startsWith('data:application') || responseText.includes('<!DOCTYPE html>')) {
          throw new Error('API调用被CORS限制阻止，请启用代理模式或使用服务器端调用');
        }
        
        throw new Error(`API响应格式异常: ${jsonError.message}`);
      }
      
      console.log('解析后的API响应:', data);
      
      // 如果使用代理，需要解析contents字段
      if (this.qweatherConfig.useProxy && data.contents) {
        try {
          const weatherData = JSON.parse(data.contents);
          console.log('解析后的天气数据:', weatherData);
          return weatherData;
        } catch (parseError) {
          console.error('代理内容解析失败:', parseError.message);
          throw new Error(`代理响应解析失败: ${parseError.message}`);
        }
      }
      
      return data;
    } catch (error) {
      console.error('请求错误:', error);
      clearTimeout(timeoutId);
      throw error;
    }
  }
  
  // 和风天气API - 实况天气 (官方标准格式)
  async _getQWeatherNow(cityCode) {
    if (!this.qweatherConfig.key || this.qweatherConfig.key === 'YOUR_QWEATHER_API_KEY') {
      throw new Error('请先配置和风天气API Key');
    }
    
    // 按官方文档格式构建URL: /v7/weather/now?location=101010100
    const url = `${this.qweatherConfig.baseUrl}/weather/now?location=${cityCode}&key=${this.qweatherConfig.key}`;
    console.log('实时天气API请求:', url);
    
    const data = await this._request(url, this.qweatherConfig.timeout);
    
    // 检查官方返回的状态码
    if (data.code !== '200') {
      const errorMsg = this._getErrorMessage(data.code);
      throw new Error(`和风天气API错误 ${data.code}: ${errorMsg}`);
    }
    
    // 验证必要的数据结构
    if (!data.now) {
      throw new Error('API返回数据结构异常: 缺少now字段');
    }
    
    return this._formatQWeatherNow(data, cityCode);
  }
  
  // 和风天气API - 未来天气预报 (官方标准格式)
  async _getQWeatherForecast(cityCode, days = 7) {
    if (!this.qweatherConfig.key || this.qweatherConfig.key === 'YOUR_QWEATHER_API_KEY') {
      throw new Error('请先配置和风天气API Key');
    }
    
    // 按官方文档确定路径参数: 3d, 7d, 10d, 15d, 30d
    let endpoint;
    if (days <= 3) endpoint = '3d';
    else if (days <= 7) endpoint = '7d';
    else if (days <= 10) endpoint = '10d';
    else if (days <= 15) endpoint = '15d';
    else endpoint = '30d';
    
    // 按官方文档格式构建URL: /v7/weather/{days}?location=101010100
    const url = `${this.qweatherConfig.baseUrl}/weather/${endpoint}?location=${cityCode}&key=${this.qweatherConfig.key}`;
    console.log(`${days}天预报API请求:`, url);
    
    const data = await this._request(url, this.qweatherConfig.timeout);
    
    // 检查官方返回的状态码
    if (data.code !== '200') {
      const errorMsg = this._getErrorMessage(data.code);
      throw new Error(`和风天气预报API错误 ${data.code}: ${errorMsg}`);
    }
    
    // 验证必要的数据结构
    if (!data.daily || !Array.isArray(data.daily)) {
      throw new Error('API返回数据结构异常: 缺少daily数组字段');
    }
    
    return this._formatQWeatherForecast(data);
  }
  
  // 和风天气API - 空气质量 (官方标准格式)
  async _getQWeatherAir(cityCode) {
    if (!this.qweatherConfig.key || this.qweatherConfig.key === 'YOUR_QWEATHER_API_KEY') {
      throw new Error('请先配置和风天气API Key');
    }
    
    // 按官方文档格式构建URL: /v7/air/now?location=101010100
    const url = `${this.qweatherConfig.baseUrl}/air/now?location=${cityCode}&key=${this.qweatherConfig.key}`;
    console.log('空气质量API请求:', url);
    
    const data = await this._request(url, this.qweatherConfig.timeout);
    
    // 检查官方返回的状态码
    if (data.code !== '200') {
      const errorMsg = this._getErrorMessage(data.code);
      throw new Error(`和风空气质量API错误 ${data.code}: ${errorMsg}`);
    }
    
    // 验证必要的数据结构
    if (!data.now) {
      throw new Error('API返回数据结构异常: 缺少now字段');
    }
    
    return this._formatQWeatherAir(data);
  }
  
  // 格式化和风天气实况数据 (官方字段对照)
  _formatQWeatherNow(data, cityCode) {
    const weather = data.now;
    return {
      // 基本天气信息 (兼容旧字段名)
      temp: weather.temp,                    // 温度
      temperature: weather.temp,             // 温度 (应用期望字段)
      feelsLike: weather.feelsLike,         // 体感温度
      text: weather.text,                   // 天气状况文字描述
      condition: weather.text,              // 天气状况 (应用期望字段)
      icon: weather.icon,                   // 天气图标代码
      
      // 城市信息 (从cityCode反查)
      cityName: this._getCityNameFromCode(cityCode || ''),
      
      // 风力信息
      wind360: weather.wind360,             // 风向360角度
      windDir: weather.windDir,             // 风向
      windSpeed: weather.windSpeed,         // 风速(km/h)
      windScale: weather.windScale,         // 风力等级
      
      // 其他气象数据
      humidity: weather.humidity,           // 相对湿度(%)
      precip: weather.precip,              // 过去1小时降水量(mm)
      pressure: weather.pressure,          // 大气压强(hPa)
      vis: weather.vis,                    // 能见度(km)
      cloud: weather.cloud,                // 云量(%)，可能为空
      dew: weather.dew,                    // 露点温度，可能为空
      
      // 时间和数据源
      obsTime: weather.obsTime,            // 数据观测时间
      updateTime: data.updateTime,         // API最近更新时间
      fxLink: data.fxLink,                 // 响应式页面链接
      source: 'qweather',
      apiVersion: 'v7'
    };
  }
  
  // 格式化和风天气预报数据 (官方字段对照)
  _formatQWeatherForecast(data) {
    return data.daily.map(day => ({
      // 日期
      fxDate: day.fxDate,                  // 预报日期
      
      // 温度
      tempMax: day.tempMax,                // 最高温度
      tempMin: day.tempMin,                // 最低温度
      
      // 天气状况
      iconDay: day.iconDay,                // 白天天气图标代码
      textDay: day.textDay,                // 白天天气状况描述
      iconNight: day.iconNight,            // 夜间天气图标代码  
      textNight: day.textNight,            // 夜间天气状况描述
      
      // 白天风力
      wind360Day: day.wind360Day,          // 白天风向360角度
      windDirDay: day.windDirDay,          // 白天风向
      windScaleDay: day.windScaleDay,      // 白天风力等级
      windSpeedDay: day.windSpeedDay,      // 白天风速(km/h)
      
      // 夜间风力
      wind360Night: day.wind360Night,      // 夜间风向360角度
      windDirNight: day.windDirNight,      // 夜间风向
      windScaleNight: day.windScaleNight,  // 夜间风力等级
      windSpeedNight: day.windSpeedNight,  // 夜间风速(km/h)
      
      // 其他气象数据
      precip: day.precip,                  // 当天总降水量(mm)
      uvIndex: day.uvIndex,                // 紫外线强度指数
      humidity: day.humidity,              // 相对湿度(%)
      pressure: day.pressure,              // 大气压强(hPa)
      vis: day.vis,                        // 能见度(km)
      cloud: day.cloud,                    // 云量(%)，可能为空
      
      // 天文数据
      sunrise: day.sunrise,                // 日出时间，高纬度地区可能为空
      sunset: day.sunset,                  // 日落时间，高纬度地区可能为空
      moonrise: day.moonrise,              // 月升时间，可能为空
      moonset: day.moonset,                // 月落时间，可能为空
      moonPhase: day.moonPhase,            // 月相名称
      moonPhaseIcon: day.moonPhaseIcon,    // 月相图标代码
      
      // 数据源信息
      source: 'qweather',
      apiVersion: 'v7'
    }));
  }
  
  // 格式化空气质量数据 (官方字段对照)
  _formatQWeatherAir(data) {
    const air = data.now;
    return {
      // 空气质量指数
      aqi: air.aqi,                        // 空气质量指数
      level: air.level,                    // 空气质量指数等级
      category: air.category,              // 空气质量指数级别
      primary: air.primary,                // 空气质量的主要污染物，优时返回NA
      
      // 主要污染物浓度
      pm10: air.pm10,                      // PM10
      pm2p5: air.pm2p5,                    // PM2.5
      no2: air.no2,                        // 二氧化氮
      so2: air.so2,                        // 二氧化硫
      co: air.co,                          // 一氧化碳
      o3: air.o3,                          // 臭氧
      
      // 时间信息
      pubTime: air.pubTime,                // 空气质量数据发布时间
      updateTime: data.updateTime,         // API最近更新时间
      fxLink: data.fxLink,                 // 响应式页面链接
      
      // 数据源信息
      source: 'qweather',
      apiVersion: 'v7'
    };
  }
  
  // 公共接口 - 获取当前天气
  async getCurrentWeather(cityCode) {
    const cacheKey = this._getCacheKey('current', cityCode);
    
    // 检查缓存
    let cached = this._getFromCache(cacheKey);
    if (cached) {
      return cached;
    }
    
    try {
      // 优先使用和风天气
      if (this.apiStatus.qweather) {
        const weather = await this._getQWeatherNow(cityCode);
        this._saveToCache(cacheKey, weather);
        return weather;
      } else {
        throw new Error('API服务不可用');
      }
    } catch (error) {
      console.warn('和风天气API调用失败:', error.message);
      this.apiStatus.qweather = false;
      
      // 可以在这里添加OpenWeatherMap备用逻辑
      throw new Error('获取天气数据失败，请稍后重试');
    }
  }
  
  // 公共接口 - 获取天气预报
  async getWeatherForecast(cityCode, days = 7) {
    const cacheKey = this._getCacheKey(`forecast_${days}`, cityCode);
    
    // 检查缓存
    let cached = this._getFromCache(cacheKey);
    if (cached) {
      return cached;
    }
    
    try {
      if (this.apiStatus.qweather) {
        const forecast = await this._getQWeatherForecast(cityCode, days);
        this._saveToCache(cacheKey, forecast);
        return forecast;
      } else {
        throw new Error('API服务不可用');
      }
    } catch (error) {
      console.warn('获取天气预报失败:', error.message);
      this.apiStatus.qweather = false;
      throw new Error('获取天气预报失败，请稍后重试');
    }
  }
  
  // 公共接口 - 获取空气质量
  async getAirQuality(cityCode) {
    const cacheKey = this._getCacheKey('air', cityCode);
    
    // 检查缓存
    let cached = this._getFromCache(cacheKey);
    if (cached) {
      return cached;
    }
    
    try {
      if (this.apiStatus.qweather) {
        const air = await this._getQWeatherAir(cityCode);
        this._saveToCache(cacheKey, air);
        return air;
      } else {
        throw new Error('API服务不可用');
      }
    } catch (error) {
      console.warn('获取空气质量失败:', error.message);
      throw new Error('获取空气质量数据失败，请稍后重试');
    }
  }
  
  // 综合天气数据获取
  async getCompleteWeatherData(cityCode) {
    try {
      const [current, forecast, air] = await Promise.allSettled([
        this.getCurrentWeather(cityCode),
        this.getWeatherForecast(cityCode, 7),
        this.getAirQuality(cityCode)
      ]);
      
      return {
        current: current.status === 'fulfilled' ? current.value : null,
        forecast: forecast.status === 'fulfilled' ? forecast.value : [],
        air: air.status === 'fulfilled' ? air.value : null,
        error: current.status === 'rejected' ? current.reason.message : null
      };
    } catch (error) {
      throw new Error('获取天气数据失败');
    }
  }
  
  // 清理缓存
  clearCache() {
    this.cache.clear();
  }
  
  // 获取缓存统计
  getCacheStats() {
    return {
      size: this.cache.size,
      expiry: this.cacheExpiry,
      apiStatus: this.apiStatus,
      useProxy: this.qweatherConfig.useProxy
    };
  }
  
  // 切换CORS代理模式
  toggleProxy(enable = true) {
    this.qweatherConfig.useProxy = enable;
    this.clearCache(); // 清除缓存以应用新设置
    console.log(`CORS代理模式: ${enable ? '已启用' : '已禁用'}`);
    console.log('当前配置:', this.qweatherConfig);
  }
  
  // 切换认证方式
  toggleHeaderAuth(enable = true) {
    this.qweatherConfig.useHeaderAuth = enable;
    this.clearCache();
    console.log(`头部认证模式: ${enable ? '已启用' : '已禁用'}`);
  }
  
  // 根据官方文档获取错误信息
  _getErrorMessage(code) {
    const errorMessages = {
      '200': '成功',
      '204': '请求成功，但无数据',
      '400': '请求错误',
      '401': 'API Key无效或认证失败',
      '402': '超出调用次数或余额不足',
      '403': '无访问权限或请求被禁止',
      '404': '查询的数据不存在',
      '429': '超过限制QPM（每分钟请求数）',
      '500': '服务器内部错误'
    };
    return errorMessages[code] || `未知错误码: ${code}`;
  }
  
  // 测试API连通性（按官方文档格式）
  async testConnection() {
    try {
      const weather = await this.getCurrentWeather('101010100'); // 北京
      return {
        success: true,
        message: '连接成功',
        data: weather
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error
      };
    }
  }

  // 城市查询API（按官方文档）
  async searchCity(keyword) {
    if (!keyword) {
      throw new Error('搜索关键词不能为空');
    }

    const url = `${this.qweatherConfig.geoUrl}/city/lookup?location=${encodeURIComponent(keyword)}&key=${this.qweatherConfig.key}`;
    console.log('城市查询API请求:', url);

    const data = await this._request(url, this.qweatherConfig.timeout);

    if (data.code !== '200') {
      const errorMsg = this._getErrorMessage(data.code);
      throw new Error(`城市查询API错误 ${data.code}: ${errorMsg}`);
    }

    if (!data.location || !Array.isArray(data.location)) {
      throw new Error('API返回数据结构异常: 缺少location数组字段');
    }

    return data.location.map(city => ({
      id: city.id,
      name: city.name,
      country: city.country,
      adm1: city.adm1,  // 省/州
      adm2: city.adm2,  // 市
      lat: city.lat,
      lon: city.lon,
      tz: city.tz,
      utcOffset: city.utcOffset,
      isDst: city.isDst,
      type: city.type,
      rank: city.rank,
      fxLink: city.fxLink,
      source: 'qweather'
    }));
  }

  // 从cityCode反查城市名称的辅助函数
  _getCityNameFromCode(cityCode) {
    // 简单的城市码映射，可以后续扩展
    const cityMap = {
      '101010100': '北京',
      '101020100': '上海',
      '101280601': '深圳',
      '101200101': '武汉',
      '101250101': '长沙',
      '101280101': '广州'
    };
    return cityMap[cityCode] || '未知城市';
  }
}

// 全局天气API实例
window.weatherAPI = new WeatherAPI();

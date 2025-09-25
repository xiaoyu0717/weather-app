// 中国天气查询应用主程序
class WeatherApp {
  constructor() {
    this.currentCity = null;
    this.searchTimeout = null;
    this.refreshInterval = null;
    
    // DOM元素引用
    this.elements = this.initElements();
    this.init();
  }
  
  initElements() {
    return {
      searchInput: document.getElementById('city-search'),
      searchBtn: document.getElementById('search-btn'),
      searchSuggestions: document.getElementById('search-suggestions'),
      popularCities: document.getElementById('popular-cities'),
      weatherMain: document.getElementById('weather-main'),
      loadingOverlay: document.getElementById('loading-overlay'),
      currentCity: document.getElementById('current-city'),
      currentTime: document.getElementById('current-time'),
      currentTemp: document.getElementById('current-temp'),
      feelsLike: document.getElementById('feels-like'),
      weatherDesc: document.getElementById('weather-desc'),
      weatherIcon: document.getElementById('weather-icon'),
      humidity: document.getElementById('humidity'),
      windSpeed: document.getElementById('wind-speed'),
      pressure: document.getElementById('pressure'),
      visibility: document.getElementById('visibility'),
      refreshBtn: document.getElementById('refresh-btn'),
      airQualityCard: document.getElementById('air-quality-card'),
      aqiValue: document.getElementById('aqi-value'),
      aqiLevel: document.getElementById('aqi-level'),
      pm25: document.getElementById('pm25'),
      pm10: document.getElementById('pm10'),
      o3: document.getElementById('o3'),
      no2: document.getElementById('no2'),
      forecastContainer: document.getElementById('forecast-container'),
      errorMessage: document.getElementById('error-message'),
      errorText: document.getElementById('error-text'),
      errorClose: document.getElementById('error-close'),
      cacheInfo: document.getElementById('cache-info')
    };
  }
  
  init() {
    this.bindEvents();
    this.hideLoading();
    this.updateCacheInfo();
    this.startAutoRefresh();
    
    const lastCity = localStorage.getItem('lastSelectedCity');
    if (lastCity) {
      this.loadCityWeather(lastCity);
    }
  }
  
  bindEvents() {
    this.elements.searchInput.addEventListener('input', this.handleSearchInput.bind(this));
    this.elements.searchInput.addEventListener('keypress', this.handleSearchKeypress.bind(this));
    this.elements.searchBtn.addEventListener('click', this.handleSearchClick.bind(this));
    this.elements.popularCities.addEventListener('click', this.handleCityTagClick.bind(this));
    this.elements.refreshBtn.addEventListener('click', this.handleRefreshClick.bind(this));
    this.elements.errorClose.addEventListener('click', this.hideError.bind(this));
    this.elements.searchSuggestions.addEventListener('click', this.handleSuggestionClick.bind(this));
    
    document.addEventListener('keydown', this.handleKeydown.bind(this));
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-container')) {
        this.hideSuggestions();
      }
    });
  }
  
  handleSearchInput(e) {
    const keyword = e.target.value.trim();
    
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    
    this.searchTimeout = setTimeout(() => {
      if (keyword) {
        this.showSearchSuggestions(keyword);
      } else {
        this.hideSuggestions();
      }
    }, 300);
  }
  
  handleSearchKeypress(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      this.handleSearchClick();
    }
  }
  
  handleSearchClick() {
    const keyword = this.elements.searchInput.value.trim();
    if (keyword) {
      const cities = searchCities(keyword);
      if (cities.length > 0) {
        this.selectCity(cities[0].name);
      } else {
        this.showError('未找到相关城市，请检查输入');
      }
    }
  }
  
  handleCityTagClick(e) {
    if (e.target.classList.contains('city-tag')) {
      const cityName = e.target.dataset.city;
      this.selectCity(cityName);
    }
  }
  
  handleSuggestionClick(e) {
    const suggestionItem = e.target.closest('.suggestion-item');
    if (suggestionItem) {
      const cityName = suggestionItem.dataset.city;
      this.selectCity(cityName);
    }
  }
  
  handleRefreshClick() {
    if (this.currentCity) {
      weatherAPI.clearCache();
      this.loadCityWeather(this.currentCity);
      this.updateCacheInfo();
    }
  }
  
  handleKeydown(e) {
    if (e.key === 'Escape') {
      this.hideSuggestions();
      this.elements.searchInput.blur();
    }
    
    if (e.key === 'F5' || (e.ctrlKey && e.key === 'r')) {
      e.preventDefault();
      this.handleRefreshClick();
    }
  }
  
  showSearchSuggestions(keyword) {
    const cities = searchCities(keyword);
    
    if (cities.length === 0) {
      this.hideSuggestions();
      return;
    }
    
    const html = cities.map(city => `
      <div class="suggestion-item" data-city="${city.name}">
        <span class="suggestion-city">${city.name}</span>
        <span class="suggestion-province">${city.province}</span>
      </div>
    `).join('');
    
    this.elements.searchSuggestions.innerHTML = html;
    this.elements.searchSuggestions.style.display = 'block';
  }
  
  hideSuggestions() {
    this.elements.searchSuggestions.style.display = 'none';
    this.elements.searchSuggestions.innerHTML = '';
  }
  
  async selectCity(cityName) {
    this.hideSuggestions();
    this.elements.searchInput.value = cityName;
    localStorage.setItem('lastSelectedCity', cityName);
    await this.loadCityWeather(cityName);
  }
  
  async loadCityWeather(cityName) {
    try {
      this.showLoading();
      
      const cityInfo = getCityInfo(cityName);
      if (!cityInfo) {
        throw new Error(`未找到城市: ${cityName}`);
      }
      
      this.currentCity = cityName;
      this.elements.currentCity.textContent = cityName;
      this.updateCurrentTime();
      
      const weatherData = await weatherAPI.getCompleteWeatherData(cityInfo.cityCode);
      
      if (weatherData.error) {
        throw new Error(weatherData.error);
      }
      
      this.updateCurrentWeather(weatherData.current);
      this.updateAirQuality(weatherData.air);
      this.updateForecast(weatherData.forecast);
      
      this.elements.weatherMain.style.display = 'block';
      this.updateCacheInfo();
      
    } catch (error) {
      console.error('加载天气数据失败:', error);
      this.showError(error.message || '获取天气数据失败，请稍后重试');
    } finally {
      this.hideLoading();
    }
  }
  
  updateCurrentWeather(weather) {
    if (!weather) return;
    
    this.elements.currentTemp.textContent = weather.temp || '--';
    this.elements.feelsLike.textContent = weather.feelsLike || '--';
    this.elements.weatherDesc.textContent = weather.text || '--';
    this.elements.humidity.textContent = weather.humidity ? `${weather.humidity}%` : '--%';
    this.elements.windSpeed.textContent = weather.windSpeed ? `${weather.windSpeed} km/h` : '-- km/h';
    this.elements.pressure.textContent = weather.pressure ? `${weather.pressure} hPa` : '-- hPa';
    this.elements.visibility.textContent = weather.vis ? `${weather.vis} km` : '-- km';
    
    const iconMap = {
      '100': '☀️', '101': '🌤️', '102': '⛅', '103': '☁️', '104': '☁️',
      '300': '🌦️', '301': '🌦️', '302': '⛈️', '303': '⛈️',
      '400': '❄️', '401': '❄️', '402': '🌨️', '403': '🌨️',
      '500': '🌫️', '501': '🌫️'
    };
    
    this.elements.weatherIcon.textContent = iconMap[weather.icon] || '🌤️';
  }
  
  updateAirQuality(air) {
    if (!air) {
      this.elements.airQualityCard.style.display = 'none';
      return;
    }
    
    this.elements.airQualityCard.style.display = 'block';
    this.elements.aqiValue.textContent = air.aqi || '--';
    this.elements.aqiLevel.textContent = air.category || '--';
    
    const aqiLevel = parseInt(air.aqi) || 0;
    let levelClass = 'aqi-excellent';
    if (aqiLevel > 300) levelClass = 'aqi-hazardous';
    else if (aqiLevel > 200) levelClass = 'aqi-very-unhealthy';
    else if (aqiLevel > 150) levelClass = 'aqi-unhealthy';
    else if (aqiLevel > 100) levelClass = 'aqi-moderate';
    else if (aqiLevel > 50) levelClass = 'aqi-good';
    
    this.elements.aqiValue.className = `aqi-value ${levelClass}`;
    this.elements.aqiLevel.className = `aqi-level ${levelClass}`;
    
    this.elements.pm25.textContent = air.pm2p5 || '--';
    this.elements.pm10.textContent = air.pm10 || '--';
    this.elements.o3.textContent = air.o3 || '--';
    this.elements.no2.textContent = air.no2 || '--';
  }
  
  updateForecast(forecast) {
    if (!forecast || forecast.length === 0) return;
    
    const html = forecast.map((day, index) => {
      // 修复日期字段名 (API返回fxDate)
      const dateStr = day.fxDate || day.date;
      const date = new Date(dateStr);
      
      // 格式化日期显示
      let displayDate;
      if (index === 0) {
        displayDate = '今天';
      } else if (index === 1) {
        displayDate = '明天';
      } else {
        // 使用更清晰的日期格式: "12月25日"
        const month = date.getMonth() + 1;
        const dayOfMonth = date.getDate();
        displayDate = `${month}月${dayOfMonth}日`;
      }
      
      const iconMap = {
        '100': '☀️', '101': '🌤️', '102': '⛅', '103': '☁️', '104': '☁️',
        '200': '🌦️', '300': '🌦️', '301': '🌦️', '302': '⛈️', '303': '⛈️',
        '400': '❄️', '401': '❄️', '402': '🌨️', '403': '🌨️',
        '500': '🌫️', '501': '🌫️', '502': '🌫️', '503': '🌫️'
      };
      
      // 确保温度数据存在且为有效数字
      const tempMax = (day.tempMax && !isNaN(day.tempMax)) ? day.tempMax : '--';
      const tempMin = (day.tempMin && !isNaN(day.tempMin)) ? day.tempMin : '--';
      
      return `
        <div class="forecast-item">
          <div class="forecast-date">${displayDate}</div>
          <div class="forecast-icon">${iconMap[day.iconDay] || '🌤️'}</div>
          <div class="forecast-desc">${day.textDay || '--'}</div>
          <div class="forecast-temps">
            <span class="temp-high">${tempMax}${tempMax !== '--' ? '°' : ''}</span>
            <span class="temp-divider">/</span>
            <span class="temp-low">${tempMin}${tempMin !== '--' ? '°' : ''}</span>
          </div>
          <div class="forecast-details">
            湿度: ${day.humidity || '--'}%<br>
            降水: ${day.precip || '0'}mm
          </div>
        </div>
      `;
    }).join('');
    
    this.elements.forecastContainer.innerHTML = html;
  }
  
  showLoading() {
    this.elements.loadingOverlay.style.display = 'flex';
    this.elements.loadingOverlay.classList.remove('fade-out');
  }
  
  hideLoading() {
    this.elements.loadingOverlay.classList.add('fade-out');
    setTimeout(() => {
      this.elements.loadingOverlay.style.display = 'none';
    }, 500);
  }
  
  showError(message) {
    this.elements.errorText.textContent = message;
    this.elements.errorMessage.style.display = 'block';
    
    setTimeout(() => {
      this.hideError();
    }, 5000);
  }
  
  hideError() {
    this.elements.errorMessage.style.display = 'none';
  }
  
  updateCurrentTime() {
    const now = new Date();
    const timeStr = now.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      weekday: 'short'
    });
    this.elements.currentTime.textContent = `更新时间: ${timeStr}`;
  }
  
  updateCacheInfo() {
    const stats = weatherAPI.getCacheStats();
    this.elements.cacheInfo.textContent = `缓存: ${stats.size} 项`;
  }
  
  startAutoRefresh() {
    this.refreshInterval = setInterval(() => {
      if (this.currentCity) {
        this.loadCityWeather(this.currentCity);
      }
    }, 30 * 60 * 1000);
  }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
  window.weatherApp = new WeatherApp();
});

// 处理页面可见性变化
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && window.weatherApp) {
    if (window.weatherApp.currentCity) {
      window.weatherApp.updateCurrentTime();
      window.weatherApp.updateCacheInfo();
    }
  }
});

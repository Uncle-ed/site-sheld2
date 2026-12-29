import React, { useState, useEffect } from 'react';
import { useSite, SiteStyles, ServiceItem } from '../context/SiteContext';
import { hashPassword, verifyPassword, loginRateLimiter, sanitizeInput, isSessionValid } from '../utils/security';
import { Shield, Eye, EyeOff, LogOut, Palette, FileText, Layout, Settings, Plus, Trash2, Save, RotateCcw, Lock, AlertTriangle, CheckCircle, Monitor, ChevronRight, ChevronDown } from 'lucide-react';

const DEFAULT_HASH = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'; // placeholder

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [lockoutTime, setLockoutTime] = useState(0);
  const [activeTab, setActiveTab] = useState<'styles' | 'content' | 'services' | 'preview'>('styles');
  const [saveMessage, setSaveMessage] = useState('');
  const [expandedSection, setExpandedSection] = useState<string>('');

  const { styles, content, updateStyles, updateContent, updateService, addService, removeService, resetToDefaults } = useSite();

  // Check for existing session
  useEffect(() => {
    try {
      const session = localStorage.getItem('autoschit_session');
      if (session) {
        const { expires } = JSON.parse(session);
        if (isSessionValid(expires)) {
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem('autoschit_session');
        }
      }
    } catch (e) {
      localStorage.removeItem('autoschit_session');
    }
  }, []);

  // Lockout timer
  useEffect(() => {
    if (lockoutTime > 0) {
      const timer = setInterval(() => {
        setLockoutTime(prev => {
          if (prev <= 1000) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1000;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [lockoutTime]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (!loginRateLimiter.check()) {
      const remaining = loginRateLimiter.getRemainingTime();
      setLockoutTime(remaining);
      setLoginError(`Слишком много попыток. Подождите ${Math.ceil(remaining / 60000)} мин.`);
      return;
    }

    loginRateLimiter.record();

    try {
      // Get stored hash or use default
      const storedHash = localStorage.getItem('autoschit_admin_hash') || DEFAULT_HASH;
      
      // Default password is 'admin123' for first login
      const defaultAdminHash = await hashPassword('admin123');
      const effectiveHash = storedHash === DEFAULT_HASH ? defaultAdminHash : storedHash;
      
      const isValid = await verifyPassword(password, effectiveHash);
      
      if (isValid) {
        const session = { token: crypto.randomUUID(), expires: Date.now() + 3600000 };
        localStorage.setItem('autoschit_session', JSON.stringify(session));
        setIsAuthenticated(true);
        setLoginAttempts(0);
        setPassword('');
      } else {
        setLoginAttempts(prev => prev + 1);
        setLoginError(`Неверный пароль. Осталось попыток: ${5 - loginAttempts - 1}`);
      }
    } catch (error) {
      setLoginError('Ошибка авторизации. Попробуйте позже.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('autoschit_session');
    setIsAuthenticated(false);
    setPassword('');
  };

  const handleSave = () => {
    setSaveMessage('Изменения сохранены!');
    setTimeout(() => setSaveMessage(''), 3000);
  };

  const handleReset = () => {
    if (confirm('Вы уверены? Все изменения будут сброшены к настройкам по умолчанию.')) {
      resetToDefaults();
      setSaveMessage('Настройки сброшены к значениям по умолчанию');
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  const handleChangePassword = async () => {
    const newPass = prompt('Введите новый пароль (мин. 8 символов):');
    if (!newPass) return;
    if (newPass.length < 8) {
      alert('Пароль должен содержать минимум 8 символов');
      return;
    }
    const confirm2 = prompt('Повторите пароль:');
    if (newPass !== confirm2) {
      alert('Пароли не совпадают');
      return;
    }
    const newHash = await hashPassword(newPass);
    localStorage.setItem('autoschit_admin_hash', newHash);
    alert('Пароль успешно изменён!');
  };

  // Login Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#0f172a' }}>
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: '#1e40af' }}>
              <Lock size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Панель администратора</h1>
            <p className="text-gray-400">АвтоЩит — Управление сайтом</p>
          </div>
          
          {lockoutTime > 0 ? (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 text-center">
              <AlertTriangle size={32} className="text-red-400 mx-auto mb-3" />
              <p className="text-red-300">Доступ временно заблокирован</p>
              <p className="text-red-400 text-sm mt-2">Подождите {Math.ceil(lockoutTime / 60000)} мин.</p>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="bg-slate-800/50 border border-white/10 rounded-2xl p-6">
              <div className="mb-4">
                <label className="block text-sm text-gray-300 mb-2">Пароль</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(sanitizeInput(e.target.value))}
                    className="w-full px-4 py-3 bg-slate-900 border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-500 pr-12"
                    placeholder="Введите пароль"
                    autoComplete="off"
                    maxLength={100}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
              
              {loginError && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-300 text-sm">
                  {loginError}
                </div>
              )}
              
              <button type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors">
                Войти
              </button>
              
              <p className="text-center text-gray-500 text-xs mt-4">
                Пароль по умолчанию: admin123
              </p>
            </form>
          )}
          
          <div className="mt-6 text-center">
            <p className="text-gray-500 text-xs flex items-center justify-center gap-1">
              <Shield size={12} />
              Защищено: шифрование, rate-limiting, XSS-защита
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Admin Panel
  return (
    <div className="min-h-screen flex" style={{ backgroundColor: '#0f172a', color: '#e2e8f0' }}>
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 flex flex-col" style={{ backgroundColor: '#1e293b' }}>
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#1e40af' }}>
              <Shield size={18} className="text-white" />
            </div>
            <div>
              <div className="font-bold text-sm">АвтоЩит</div>
              <div className="text-xs text-gray-400">Админ-панель</div>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 p-3 space-y-1">
          {[
            { id: 'styles', label: 'Стили', icon: <Palette size={18} /> },
            { id: 'content', label: 'Контент', icon: <FileText size={18} /> },
            { id: 'services', label: 'Услуги', icon: <Layout size={18} /> },
            { id: 'preview', label: 'Предпросмотр', icon: <Monitor size={18} /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                activeTab === tab.id ? 'bg-blue-600/20 text-blue-400' : 'hover:bg-white/5 text-gray-300'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>
        
        <div className="p-3 border-t border-white/10 space-y-1">
          <button onClick={handleChangePassword} className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm hover:bg-white/5 text-gray-300">
            <Settings size={18} />
            Сменить пароль
          </button>
          <button onClick={handleReset} className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm hover:bg-white/5 text-gray-300">
            <RotateCcw size={18} />
            Сбросить всё
          </button>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm hover:bg-red-500/10 text-red-400">
            <LogOut size={18} />
            Выйти
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Top bar */}
        <div className="sticky top-0 z-10 border-b border-white/10 px-6 py-4 flex items-center justify-between backdrop-blur-md" style={{ backgroundColor: '#0f172aee' }}>
          <h1 className="text-xl font-bold">
            {activeTab === 'styles' && '🎨 Редактор стилей'}
            {activeTab === 'content' && '📝 Редактор контента'}
            {activeTab === 'services' && '📋 Управление услугами'}
            {activeTab === 'preview' && '👁 Предпросмотр сайта'}
          </h1>
          <div className="flex items-center gap-3">
            {saveMessage && (
              <span className="flex items-center gap-1 text-green-400 text-sm">
                <CheckCircle size={14} />
                {saveMessage}
              </span>
            )}
            <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors">
              <Save size={16} />
              Сохранить
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Styles Tab */}
          {activeTab === 'styles' && (
            <div className="space-y-6 max-w-4xl">
              <StyleSection title="Цвета" expanded={expandedSection === 'colors'} onToggle={() => setExpandedSection(expandedSection === 'colors' ? '' : 'colors')}>
                <ColorInput label="Основной цвет" value={styles.primaryColor} onChange={(v) => updateStyles({ primaryColor: v })} />
                <ColorInput label="Вторичный цвет" value={styles.secondaryColor} onChange={(v) => updateStyles({ secondaryColor: v })} />
                <ColorInput label="Акцентный цвет" value={styles.accentColor} onChange={(v) => updateStyles({ accentColor: v })} />
                <ColorInput label="Цвет фона" value={styles.backgroundColor} onChange={(v) => updateStyles({ backgroundColor: v })} />
                <ColorInput label="Цвет текста" value={styles.textColor} onChange={(v) => updateStyles({ textColor: v })} />
                <ColorInput label="Цвет карточек" value={styles.cardBgColor} onChange={(v) => updateStyles({ cardBgColor: v })} />
              </StyleSection>
              
              <StyleSection title="Типографика" expanded={expandedSection === 'typo'} onToggle={() => setExpandedSection(expandedSection === 'typo' ? '' : 'typo')}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Шрифт заголовков</label>
                    <select value={styles.headingFont} onChange={(e) => updateStyles({ headingFont: e.target.value })} className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-lg text-white text-sm">
                      <option value="Inter, sans-serif">Inter</option>
                      <option value="Arial, sans-serif">Arial</option>
                      <option value="Georgia, serif">Georgia</option>
                      <option value="'Courier New', monospace">Courier New</option>
                      <option value="'Times New Roman', serif">Times New Roman</option>
                      <option value="Verdana, sans-serif">Verdana</option>
                      <option value="system-ui, sans-serif">System UI</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Основной шрифт</label>
                    <select value={styles.bodyFont} onChange={(e) => updateStyles({ bodyFont: e.target.value })} className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-lg text-white text-sm">
                      <option value="Inter, sans-serif">Inter</option>
                      <option value="Arial, sans-serif">Arial</option>
                      <option value="Georgia, serif">Georgia</option>
                      <option value="'Courier New', monospace">Courier New</option>
                      <option value="Verdana, sans-serif">Verdana</option>
                      <option value="system-ui, sans-serif">System UI</option>
                    </select>
                  </div>
                </div>
              </StyleSection>
              
              <StyleSection title="Элементы" expanded={expandedSection === 'elements'} onToggle={() => setExpandedSection(expandedSection === 'elements' ? '' : 'elements')}>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Скругление углов</label>
                  <input type="range" min="0" max="32" value={parseInt(styles.borderRadius)} onChange={(e) => updateStyles({ borderRadius: e.target.value + 'px' })} className="w-full" />
                  <span className="text-xs text-gray-500">{styles.borderRadius}</span>
                </div>
                <div className="mt-4">
                  <label className="block text-sm text-gray-400 mb-1">Градиент героя (CSS)</label>
                  <input type="text" value={styles.heroGradient} onChange={(e) => updateStyles({ heroGradient: e.target.value })} className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-lg text-white text-sm font-mono" />
                  <div className="mt-2 h-16 rounded-lg border border-white/10" style={{ background: styles.heroGradient }}></div>
                </div>
              </StyleSection>

              <StyleSection title="Предустановки тем" expanded={expandedSection === 'presets'} onToggle={() => setExpandedSection(expandedSection === 'presets' ? '' : 'presets')}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <button onClick={() => updateStyles({ primaryColor: '#1e40af', secondaryColor: '#3b82f6', accentColor: '#f59e0b', backgroundColor: '#0f172a', textColor: '#e2e8f0', cardBgColor: '#1e293b', heroGradient: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)' })} className="p-4 border border-white/10 rounded-lg hover:border-blue-500/50 transition-colors text-left">
                    <div className="flex gap-1 mb-2">
                      <div className="w-6 h-6 rounded-full" style={{ backgroundColor: '#1e40af' }}></div>
                      <div className="w-6 h-6 rounded-full" style={{ backgroundColor: '#3b82f6' }}></div>
                      <div className="w-6 h-6 rounded-full" style={{ backgroundColor: '#f59e0b' }}></div>
                    </div>
                    <span className="text-sm">Тёмная синяя</span>
                  </button>
                  <button onClick={() => updateStyles({ primaryColor: '#dc2626', secondaryColor: '#ef4444', accentColor: '#fbbf24', backgroundColor: '#1a1a1a', textColor: '#f5f5f5', cardBgColor: '#2a2a2a', heroGradient: 'linear-gradient(135deg, #1a1a1a 0%, #3d1111 50%, #1a1a1a 100%)' })} className="p-4 border border-white/10 rounded-lg hover:border-red-500/50 transition-colors text-left">
                    <div className="flex gap-1 mb-2">
                      <div className="w-6 h-6 rounded-full" style={{ backgroundColor: '#dc2626' }}></div>
                      <div className="w-6 h-6 rounded-full" style={{ backgroundColor: '#ef4444' }}></div>
                      <div className="w-6 h-6 rounded-full" style={{ backgroundColor: '#fbbf24' }}></div>
                    </div>
                    <span className="text-sm">Красная тревога</span>
                  </button>
                  <button onClick={() => updateStyles({ primaryColor: '#059669', secondaryColor: '#10b981', accentColor: '#f97316', backgroundColor: '#0c1222', textColor: '#e2e8f0', cardBgColor: '#162032', heroGradient: 'linear-gradient(135deg, #0c1222 0%, #0d3321 50%, #0c1222 100%)' })} className="p-4 border border-white/10 rounded-lg hover:border-green-500/50 transition-colors text-left">
                    <div className="flex gap-1 mb-2">
                      <div className="w-6 h-6 rounded-full" style={{ backgroundColor: '#059669' }}></div>
                      <div className="w-6 h-6 rounded-full" style={{ backgroundColor: '#10b981' }}></div>
                      <div className="w-6 h-6 rounded-full" style={{ backgroundColor: '#f97316' }}></div>
                    </div>
                    <span className="text-sm">Зелёная защита</span>
                  </button>
                </div>
              </StyleSection>
            </div>
          )}

          {/* Content Tab */}
          {activeTab === 'content' && (
            <div className="space-y-6 max-w-4xl">
              <StyleSection title="Шапка сайта" expanded={expandedSection === 'header'} onToggle={() => setExpandedSection(expandedSection === 'header' ? '' : 'header')}>
                <TextInput label="Название компании" value={content.companyName} onChange={(v) => updateContent({ companyName: v })} />
                <TextInput label="Подзаголовок" value={content.companyTagline} onChange={(v) => updateContent({ companyTagline: v })} />
              </StyleSection>
              
              <StyleSection title="Главный экран (Hero)" expanded={expandedSection === 'hero'} onToggle={() => setExpandedSection(expandedSection === 'hero' ? '' : 'hero')}>
                <TextInput label="Заголовок" value={content.heroTitle} onChange={(v) => updateContent({ heroTitle: v })} multiline />
                <TextInput label="Подзаголовок" value={content.heroSubtitle} onChange={(v) => updateContent({ heroSubtitle: v })} multiline />
                <TextInput label="Текст кнопки" value={content.heroButtonText} onChange={(v) => updateContent({ heroButtonText: v })} />
              </StyleSection>
              
              <StyleSection title="О компании" expanded={expandedSection === 'about'} onToggle={() => setExpandedSection(expandedSection === 'about' ? '' : 'about')}>
                <TextInput label="Заголовок" value={content.aboutTitle} onChange={(v) => updateContent({ aboutTitle: v })} />
                <TextInput label="Описание" value={content.aboutText} onChange={(v) => updateContent({ aboutText: v })} multiline />
                <div className="mt-4">
                  <label className="block text-sm text-gray-400 mb-2">Статистика</label>
                  {content.aboutStats.map((stat, i) => (
                    <div key={i} className="flex gap-2 mb-2">
                      <input type="text" value={stat.value} onChange={(e) => {
                        const newStats = [...content.aboutStats];
                        newStats[i] = { ...newStats[i], value: e.target.value };
                        updateContent({ aboutStats: newStats });
                      }} className="w-24 px-3 py-2 bg-slate-900 border border-white/10 rounded-lg text-white text-sm" placeholder="Значение" />
                      <input type="text" value={stat.label} onChange={(e) => {
                        const newStats = [...content.aboutStats];
                        newStats[i] = { ...newStats[i], label: e.target.value };
                        updateContent({ aboutStats: newStats });
                      }} className="flex-1 px-3 py-2 bg-slate-900 border border-white/10 rounded-lg text-white text-sm" placeholder="Подпись" />
                    </div>
                  ))}
                </div>
              </StyleSection>
              
              <StyleSection title="Преимущества" expanded={expandedSection === 'advantages'} onToggle={() => setExpandedSection(expandedSection === 'advantages' ? '' : 'advantages')}>
                {content.advantages.map((adv, i) => (
                  <div key={i} className="p-3 border border-white/10 rounded-lg mb-3">
                    <TextInput label="Заголовок" value={adv.title} onChange={(v) => {
                      const newAdv = [...content.advantages];
                      newAdv[i] = { ...newAdv[i], title: v };
                      updateContent({ advantages: newAdv });
                    }} />
                    <TextInput label="Описание" value={adv.description} onChange={(v) => {
                      const newAdv = [...content.advantages];
                      newAdv[i] = { ...newAdv[i], description: v };
                      updateContent({ advantages: newAdv });
                    }} />
                    <div className="mt-2">
                      <label className="block text-sm text-gray-400 mb-1">Иконка</label>
                      <select value={adv.icon} onChange={(e) => {
                        const newAdv = [...content.advantages];
                        newAdv[i] = { ...newAdv[i], icon: e.target.value };
                        updateContent({ advantages: newAdv });
                      }} className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-lg text-white text-sm">
                        <option value="award">🏆 Награда</option>
                        <option value="check-circle">✅ Проверка</option>
                        <option value="package">📦 Пакет</option>
                        <option value="clock">⏰ Часы</option>
                      </select>
                    </div>
                  </div>
                ))}
              </StyleSection>
              
              <StyleSection title="Контакты" expanded={expandedSection === 'contacts'} onToggle={() => setExpandedSection(expandedSection === 'contacts' ? '' : 'contacts')}>
                <TextInput label="Телефон" value={content.contactPhone} onChange={(v) => updateContent({ contactPhone: v })} />
                <TextInput label="Email" value={content.contactEmail} onChange={(v) => updateContent({ contactEmail: v })} />
                <TextInput label="Адрес" value={content.contactAddress} onChange={(v) => updateContent({ contactAddress: v })} />
                <TextInput label="Режим работы" value={content.contactWorkHours} onChange={(v) => updateContent({ contactWorkHours: v })} />
              </StyleSection>
              
              <StyleSection title="Подвал" expanded={expandedSection === 'footer'} onToggle={() => setExpandedSection(expandedSection === 'footer' ? '' : 'footer')}>
                <TextInput label="Текст подвала" value={content.footerText} onChange={(v) => updateContent({ footerText: v })} />
              </StyleSection>
            </div>
          )}

          {/* Services Tab */}
          {activeTab === 'services' && (
            <div className="max-w-4xl">
              <div className="flex items-center justify-between mb-6">
                <p className="text-gray-400">Управляйте списком услуг на сайте</p>
                <button onClick={() => {
                  const newService: ServiceItem = {
                    id: Date.now().toString(),
                    title: 'Новая услуга',
                    description: 'Описание новой услуги',
                    price: 'от 0 ₽',
                    icon: 'shield',
                  };
                  addService(newService);
                }} className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm transition-colors">
                  <Plus size={16} />
                  Добавить услугу
                </button>
              </div>
              
              <div className="space-y-4">
                {content.services.map((service) => (
                  <div key={service.id} className="p-4 border border-white/10 rounded-xl" style={{ backgroundColor: '#1e293b' }}>
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-bold text-lg">{service.title}</h3>
                      <button onClick={() => removeService(service.id)} className="p-2 hover:bg-red-500/10 rounded-lg text-red-400 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <TextInput label="Название" value={service.title} onChange={(v) => updateService(service.id, { title: v })} />
                      <TextInput label="Цена" value={service.price} onChange={(v) => updateService(service.id, { price: v })} />
                      <div className="md:col-span-2">
                        <TextInput label="Описание" value={service.description} onChange={(v) => updateService(service.id, { description: v })} multiline />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">Иконка</label>
                        <select value={service.icon} onChange={(e) => updateService(service.id, { icon: e.target.value })} className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-lg text-white text-sm">
                          <option value="shield">🛡️ Щит</option>
                          <option value="shield-check">✅ Щит с галочкой</option>
                          <option value="shield-alert">⚠️ Щит с предупреждением</option>
                          <option value="lock">🔒 Замок</option>
                          <option value="map-pin">📍 Карта</option>
                          <option value="search">🔍 Поиск</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Preview Tab */}
          {activeTab === 'preview' && (
            <div className="max-w-5xl mx-auto">
              <div className="border border-white/10 rounded-xl overflow-hidden" style={{ backgroundColor: '#1e293b' }}>
                <div className="p-3 border-b border-white/10 flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="ml-4 text-sm text-gray-400">autoschit.ru — предпросмотр</span>
                </div>
                <div className="p-6" style={{ backgroundColor: styles.backgroundColor, color: styles.textColor, fontFamily: styles.bodyFont }}>
                  {/* Mini Preview */}
                  <div className="rounded-lg overflow-hidden border border-white/10">
                    {/* Header preview */}
                    <div className="p-4 flex items-center justify-between border-b border-white/10" style={{ backgroundColor: styles.backgroundColor + 'ee' }}>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: styles.primaryColor }}>
                          <Shield size={16} className="text-white" />
                        </div>
                        <span className="font-bold text-sm" style={{ fontFamily: styles.headingFont }}>{content.companyName}</span>
                      </div>
                      <span className="text-xs opacity-50">Навигация...</span>
                    </div>
                    
                    {/* Hero preview */}
                    <div className="p-8 text-center" style={{ background: styles.heroGradient }}>
                      <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: styles.headingFont }}>{content.heroTitle}</h1>
                      <p className="text-sm opacity-70 mb-4">{content.heroSubtitle.slice(0, 80)}...</p>
                      <span className="px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ backgroundColor: styles.accentColor }}>{content.heroButtonText}</span>
                    </div>
                    
                    {/* Services preview */}
                    <div className="p-4">
                      <h2 className="text-lg font-bold mb-3 text-center" style={{ fontFamily: styles.headingFont }}>Наши услуги</h2>
                      <div className="grid grid-cols-3 gap-2">
                        {content.services.slice(0, 3).map(s => (
                          <div key={s.id} className="p-3 border border-white/10" style={{ backgroundColor: styles.cardBgColor, borderRadius: styles.borderRadius }}>
                            <div className="text-xs font-bold mb-1">{s.title}</div>
                            <div className="text-xs font-bold" style={{ color: styles.accentColor }}>{s.price}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Contacts preview */}
                    <div className="p-4 border-t border-white/10" style={{ backgroundColor: styles.cardBgColor }}>
                      <div className="flex justify-around text-xs">
                        <span>📞 {content.contactPhone}</span>
                        <span>📧 {content.contactEmail}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-center text-gray-500 text-sm mt-4">Это упрощённый предпросмотр. Для полного вида откройте главную страницу сайта.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// Helper Components
function StyleSection({ title, children, expanded, onToggle }: { title: string; children: React.ReactNode; expanded: boolean; onToggle: () => void }) {
  return (
    <div className="border border-white/10 rounded-xl overflow-hidden">
      <button onClick={onToggle} className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
        <span className="font-medium">{title}</span>
        {expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
      </button>
      {expanded && <div className="p-4 border-t border-white/10 space-y-4">{children}</div>}
    </div>
  );
}

function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="w-10 h-10 rounded-lg cursor-pointer border border-white/10" />
      </div>
      <div className="flex-1">
        <label className="block text-xs text-gray-400 mb-1">{label}</label>
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className="w-full px-3 py-1.5 bg-slate-900 border border-white/10 rounded-lg text-white text-sm font-mono" />
      </div>
    </div>
  );
}

function TextInput({ label, value, onChange, multiline }: { label: string; value: string; onChange: (v: string) => void; multiline?: boolean }) {
  return (
    <div className="mb-3">
      <label className="block text-sm text-gray-400 mb-1">{label}</label>
      {multiline ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={3} className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-lg text-white text-sm resize-y" maxLength={1000} />
      ) : (
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-lg text-white text-sm" maxLength={200} />
      )}
    </div>
  );
}

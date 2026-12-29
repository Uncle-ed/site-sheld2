import React from 'react';
import { useSite } from '../context/SiteContext';
import { Shield, ShieldCheck, ShieldAlert, Lock, MapPin, Search, Award, CheckCircle, Package, Clock, Phone, Mail, MapPinned, ChevronDown } from 'lucide-react';

const iconMap: Record<string, React.ReactNode> = {
  'shield': <Shield size={32} />,
  'shield-check': <ShieldCheck size={32} />,
  'shield-alert': <ShieldAlert size={32} />,
  'lock': <Lock size={32} />,
  'map-pin': <MapPin size={32} />,
  'search': <Search size={32} />,
  'award': <Award size={32} />,
  'check-circle': <CheckCircle size={32} />,
  'package': <Package size={32} />,
  'clock': <Clock size={32} />,
};

export default function HomePage() {
  const { styles, content } = useSite();

  return (
    <div style={{ fontFamily: styles.bodyFont, color: styles.textColor, backgroundColor: styles.backgroundColor }} className="min-h-screen">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md border-b border-white/10" style={{ backgroundColor: styles.backgroundColor + 'ee' }}>
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: styles.primaryColor }}>
              <Shield size={24} className="text-white" />
            </div>
            <span className="text-xl font-bold" style={{ fontFamily: styles.headingFont, color: styles.textColor }}>{content.companyName}</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#services" className="hover:opacity-80 transition-opacity">Услуги</a>
            <a href="#about" className="hover:opacity-80 transition-opacity">О нас</a>
            <a href="#advantages" className="hover:opacity-80 transition-opacity">Преимущества</a>
            <a href="#contacts" className="hover:opacity-80 transition-opacity">Контакты</a>
          </nav>
          <a href="#contacts" className="px-5 py-2 rounded-lg font-medium text-white transition-transform hover:scale-105" style={{ backgroundColor: styles.accentColor }}>
            Связаться
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <section className="min-h-screen flex items-center justify-center relative overflow-hidden pt-20" style={{ background: styles.heroGradient }}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 rounded-full blur-3xl" style={{ backgroundColor: styles.primaryColor }}></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full blur-3xl" style={{ backgroundColor: styles.secondaryColor }}></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 py-20 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 border border-white/20 bg-white/5">
            <ShieldCheck size={16} style={{ color: styles.accentColor }} />
            <span className="text-sm opacity-80">{content.companyTagline}</span>
          </div>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight" style={{ fontFamily: styles.headingFont }}>
            {content.heroTitle}
          </h1>
          <p className="text-lg md:text-xl opacity-80 max-w-3xl mx-auto mb-10 leading-relaxed">
            {content.heroSubtitle}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="#contacts" className="px-8 py-4 rounded-xl font-bold text-white text-lg transition-all hover:scale-105 hover:shadow-lg hover:shadow-blue-500/25" style={{ backgroundColor: styles.accentColor }}>
              {content.heroButtonText}
            </a>
            <a href="#services" className="px-8 py-4 rounded-xl font-bold text-lg border-2 border-white/20 hover:border-white/40 transition-all hover:scale-105">
              Наши услуги
            </a>
          </div>
          <div className="mt-16 animate-bounce">
            <ChevronDown size={32} className="mx-auto opacity-50" />
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4" style={{ fontFamily: styles.headingFont }}>Наши услуги</h2>
            <p className="text-lg opacity-70 max-w-2xl mx-auto">Полный спектр услуг по установке и обслуживанию охранных систем</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {content.services.map((service) => (
              <div key={service.id} className="p-6 border border-white/10 transition-all hover:scale-[1.02] hover:border-white/20 group" style={{ backgroundColor: styles.cardBgColor, borderRadius: styles.borderRadius }}>
                <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-4 transition-colors" style={{ backgroundColor: styles.primaryColor + '20', color: styles.secondaryColor }}>
                  {iconMap[service.icon] || <Shield size={32} />}
                </div>
                <h3 className="text-xl font-bold mb-2" style={{ fontFamily: styles.headingFont }}>{service.title}</h3>
                <p className="opacity-70 mb-4 leading-relaxed">{service.description}</p>
                <div className="text-lg font-bold" style={{ color: styles.accentColor }}>{service.price}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-4" style={{ backgroundColor: styles.cardBgColor }}>
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-5xl font-bold mb-6" style={{ fontFamily: styles.headingFont }}>{content.aboutTitle}</h2>
              <p className="text-lg opacity-80 leading-relaxed mb-8">{content.aboutText}</p>
              <div className="grid grid-cols-2 gap-4">
                {content.aboutStats.map((stat, i) => (
                  <div key={i} className="p-4 border border-white/10 text-center" style={{ borderRadius: styles.borderRadius, backgroundColor: styles.backgroundColor }}>
                    <div className="text-3xl font-bold mb-1" style={{ color: styles.accentColor }}>{stat.value}</div>
                    <div className="text-sm opacity-70">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="w-full aspect-square max-w-md mx-auto relative">
                <div className="absolute inset-0 rounded-full border-4 border-dashed opacity-20 animate-spin" style={{ borderColor: styles.primaryColor, animationDuration: '20s' }}></div>
                <div className="absolute inset-8 rounded-full border-4 border-dashed opacity-30 animate-spin" style={{ borderColor: styles.secondaryColor, animationDuration: '15s', animationDirection: 'reverse' }}></div>
                <div className="absolute inset-16 rounded-full flex items-center justify-center" style={{ backgroundColor: styles.primaryColor + '30' }}>
                  <Shield size={80} style={{ color: styles.accentColor }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Advantages Section */}
      <section id="advantages" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4" style={{ fontFamily: styles.headingFont }}>Почему выбирают нас</h2>
            <p className="text-lg opacity-70 max-w-2xl mx-auto">Гарантируем качество и надёжность каждой установки</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {content.advantages.map((adv, i) => (
              <div key={i} className="text-center p-6 border border-white/10 transition-all hover:border-white/20" style={{ backgroundColor: styles.cardBgColor, borderRadius: styles.borderRadius }}>
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: styles.accentColor + '20', color: styles.accentColor }}>
                  {iconMap[adv.icon] || <CheckCircle size={32} />}
                </div>
                <h3 className="text-lg font-bold mb-2" style={{ fontFamily: styles.headingFont }}>{adv.title}</h3>
                <p className="text-sm opacity-70">{adv.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-20 px-4" style={{ backgroundColor: styles.cardBgColor }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4" style={{ fontFamily: styles.headingFont }}>Как мы работаем</h2>
            <p className="text-lg opacity-70 max-w-2xl mx-auto">Простой и прозрачный процесс от заявки до полной защиты</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Консультация', desc: 'Подберём оптимальную систему под ваш автомобиль и бюджет' },
              { step: '02', title: 'Диагностика', desc: 'Проверим штатные системы и определим точки подключения' },
              { step: '03', title: 'Установка', desc: 'Профессиональный монтаж с сохранением гарантии автомобиля' },
              { step: '04', title: 'Настройка', desc: 'Обучим пользоваться системой и выдадим гарантийные документы' },
            ].map((item, i) => (
              <div key={i} className="relative p-6 text-center">
                <div className="text-5xl font-bold mb-4 opacity-20" style={{ color: styles.accentColor, fontFamily: styles.headingFont }}>{item.step}</div>
                <h3 className="text-lg font-bold mb-2" style={{ fontFamily: styles.headingFont }}>{item.title}</h3>
                <p className="text-sm opacity-70">{item.desc}</p>
                {i < 3 && (
                  <div className="hidden md:block absolute top-12 -right-3 text-2xl opacity-30" style={{ color: styles.secondaryColor }}>→</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4" style={{ fontFamily: styles.headingFont }}>Отзывы клиентов</h2>
            <p className="text-lg opacity-70 max-w-2xl mx-auto">Нам доверяют тысячи автовладельцев</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Алексей К.', car: 'Toyota Camry', text: 'Установили премиум-сигнализацию за 3 часа. Всё работает идеально, приложение удобное. Рекомендую!' },
              { name: 'Мария С.', car: 'Kia Sportage', text: 'Очень довольна сервисом! Мастера объяснили все нюансы, помогли выбрать подходящий вариант. Цена адекватная.' },
              { name: 'Дмитрий В.', car: 'BMW X5', text: 'Обратился за комплексной защитой. Установили всё скрытно, даже дилер не нашёл. GPS работает отлично.' },
            ].map((review, i) => (
              <div key={i} className="p-6 border border-white/10" style={{ backgroundColor: styles.cardBgColor, borderRadius: styles.borderRadius }}>
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(5)].map((_, j) => (
                    <span key={j} style={{ color: styles.accentColor }}>★</span>
                  ))}
                </div>
                <p className="opacity-80 mb-4 text-sm leading-relaxed">«{review.text}»</p>
                <div className="border-t border-white/10 pt-3">
                  <div className="font-bold text-sm">{review.name}</div>
                  <div className="text-xs opacity-50">{review.car}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4" style={{ background: styles.heroGradient }}>
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ fontFamily: styles.headingFont }}>Защитите свой автомобиль уже сегодня</h2>
          <p className="text-lg opacity-70 mb-8">Бесплатная консультация и подбор оптимального решения для вашего авто</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href={`tel:${content.contactPhone}`} className="px-8 py-4 rounded-xl font-bold text-white text-lg transition-all hover:scale-105" style={{ backgroundColor: styles.accentColor }}>
              📞 {content.contactPhone}
            </a>
            <a href={`mailto:${content.contactEmail}`} className="px-8 py-4 rounded-xl font-bold text-lg border-2 border-white/20 hover:border-white/40 transition-all hover:scale-105">
              ✉️ Написать нам
            </a>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contacts" className="py-20 px-4" style={{ backgroundColor: styles.cardBgColor }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4" style={{ fontFamily: styles.headingFont }}>Свяжитесь с нами</h2>
            <p className="text-lg opacity-70">Запишитесь на установку или получите консультацию</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 border border-white/10 text-center" style={{ backgroundColor: styles.backgroundColor, borderRadius: styles.borderRadius }}>
              <Phone size={32} className="mx-auto mb-3" style={{ color: styles.secondaryColor }} />
              <h3 className="font-bold mb-1">Телефон</h3>
              <p className="opacity-70 text-sm">{content.contactPhone}</p>
            </div>
            <div className="p-6 border border-white/10 text-center" style={{ backgroundColor: styles.backgroundColor, borderRadius: styles.borderRadius }}>
              <Mail size={32} className="mx-auto mb-3" style={{ color: styles.secondaryColor }} />
              <h3 className="font-bold mb-1">Email</h3>
              <p className="opacity-70 text-sm">{content.contactEmail}</p>
            </div>
            <div className="p-6 border border-white/10 text-center" style={{ backgroundColor: styles.backgroundColor, borderRadius: styles.borderRadius }}>
              <MapPinned size={32} className="mx-auto mb-3" style={{ color: styles.secondaryColor }} />
              <h3 className="font-bold mb-1">Адрес</h3>
              <p className="opacity-70 text-sm">{content.contactAddress}</p>
            </div>
            <div className="p-6 border border-white/10 text-center" style={{ backgroundColor: styles.backgroundColor, borderRadius: styles.borderRadius }}>
              <Clock size={32} className="mx-auto mb-3" style={{ color: styles.secondaryColor }} />
              <h3 className="font-bold mb-1">Режим работы</h3>
              <p className="opacity-70 text-sm">{content.contactWorkHours}</p>
            </div>
          </div>
          <div className="mt-12 text-center">
            <a href={`tel:${content.contactPhone}`} className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-white text-lg transition-all hover:scale-105" style={{ backgroundColor: styles.accentColor }}>
              <Phone size={20} />
              Позвонить сейчас
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-white/10">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: styles.primaryColor }}>
              <Shield size={18} className="text-white" />
            </div>
            <span className="font-bold" style={{ fontFamily: styles.headingFont }}>{content.companyName}</span>
          </div>
          <p className="opacity-60 text-sm">{content.footerText}</p>
        </div>
      </footer>
    </div>
  );
}

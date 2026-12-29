import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { sanitizeHTML, isValidColor } from '../utils/security';

export interface SiteStyles {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  headingFont: string;
  bodyFont: string;
  borderRadius: string;
  heroGradient: string;
  cardBgColor: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  price: string;
  icon: string;
}

export interface SiteContent {
  companyName: string;
  companyTagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroButtonText: string;
  aboutTitle: string;
  aboutText: string;
  aboutStats: { label: string; value: string }[];
  services: ServiceItem[];
  advantages: { title: string; description: string; icon: string }[];
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  contactWorkHours: string;
  footerText: string;
}

interface SiteContextType {
  styles: SiteStyles;
  content: SiteContent;
  updateStyles: (styles: Partial<SiteStyles>) => void;
  updateContent: (content: Partial<SiteContent>) => void;
  updateService: (id: string, service: Partial<ServiceItem>) => void;
  addService: (service: ServiceItem) => void;
  removeService: (id: string) => void;
  resetToDefaults: () => void;
}

const defaultStyles: SiteStyles = {
  primaryColor: '#1e40af',
  secondaryColor: '#3b82f6',
  accentColor: '#f59e0b',
  backgroundColor: '#0f172a',
  textColor: '#e2e8f0',
  headingFont: 'Inter, sans-serif',
  bodyFont: 'Inter, sans-serif',
  borderRadius: '12px',
  heroGradient: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)',
  cardBgColor: '#1e293b',
};

const defaultContent: SiteContent = {
  companyName: 'АвтоЩит',
  companyTagline: 'Профессиональная защита вашего автомобиля',
  heroTitle: 'Надёжная защита вашего автомобиля',
  heroSubtitle: 'Установка современных автосигнализаций с гарантией качества. Защита от угона, мониторинг и управление со смартфона.',
  heroButtonText: 'Записаться на установку',
  aboutTitle: 'О нашей компании',
  aboutText: 'Мы — команда сертифицированных специалистов с более чем 10-летним опытом в области автомобильной безопасности. Устанавливаем только проверенные системы от ведущих мировых производителей.',
  aboutStats: [
    { label: 'Лет опыта', value: '10+' },
    { label: 'Установок', value: '5000+' },
    { label: 'Марок авто', value: '50+' },
    { label: 'Гарантия', value: '3 года' },
  ],
  services: [
    {
      id: '1',
      title: 'Базовая сигнализация',
      description: 'Надёжная охранная система с двусторонней связью, датчиком удара и автозапуском двигателя.',
      price: 'от 15 000 ₽',
      icon: 'shield',
    },
    {
      id: '2',
      title: 'Премиум защита',
      description: 'Комплексная система с GPS-мониторингом, GSM-модулем, блокировкой двигателя и управлением через приложение.',
      price: 'от 35 000 ₽',
      icon: 'shield-check',
    },
    {
      id: '3',
      title: 'Максимальная защита',
      description: 'Противоугонный комплекс: спутниковое слежение, метки, скрытые блокировки, сирена и датчики объёма.',
      price: 'от 55 000 ₽',
      icon: 'shield-alert',
    },
    {
      id: '4',
      title: 'Иммобилайзер',
      description: 'Электронная система блокировки двигателя с индивидуальным кодом авторизации владельца.',
      price: 'от 12 000 ₽',
      icon: 'lock',
    },
    {
      id: '5',
      title: 'GPS-мониторинг',
      description: 'Отслеживание местоположения автомобиля в реальном времени, геозоны и история перемещений.',
      price: 'от 8 000 ₽',
      icon: 'map-pin',
    },
    {
      id: '6',
      title: 'Диагностика систем',
      description: 'Полная проверка установленных охранных систем, выявление неисправностей и обновление ПО.',
      price: 'от 3 000 ₽',
      icon: 'search',
    },
  ],
  advantages: [
    { title: 'Сертифицированные мастера', description: 'Все специалисты имеют сертификаты от производителей оборудования', icon: 'award' },
    { title: 'Гарантия 3 года', description: 'Предоставляем расширенную гарантию на все виды работ', icon: 'check-circle' },
    { title: 'Оригинальное оборудование', description: 'Работаем только с официальными дистрибьюторами', icon: 'package' },
    { title: 'Быстрая установка', description: 'Установка за 1-4 часа без повреждения штатной проводки', icon: 'clock' },
  ],
  contactPhone: '+7 (999) 123-45-67',
  contactEmail: 'info@autoschit.ru',
  contactAddress: 'г. Москва, ул. Автомобильная, д. 15',
  contactWorkHours: 'Пн-Сб: 9:00 - 20:00, Вс: 10:00 - 18:00',
  footerText: '© 2024 АвтоЩит. Все права защищены. Профессиональная установка автосигнализаций.',
};

const SiteContext = createContext<SiteContextType | undefined>(undefined);

const STORAGE_KEY_STYLES = 'autoschit_styles';
const STORAGE_KEY_CONTENT = 'autoschit_content';

export function SiteProvider({ children }: { children: ReactNode }) {
  const [styles, setStyles] = useState<SiteStyles>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_STYLES);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Validate colors
        Object.keys(parsed).forEach(key => {
          if (key.toLowerCase().includes('color') && !isValidColor(parsed[key])) {
            parsed[key] = (defaultStyles as any)[key];
          }
        });
        return { ...defaultStyles, ...parsed };
      }
    } catch (e) {
      console.error('Failed to load styles:', e);
    }
    return defaultStyles;
  });

  const [content, setContent] = useState<SiteContent>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONTENT);
      if (saved) {
        return { ...defaultContent, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.error('Failed to load content:', e);
    }
    return defaultContent;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_STYLES, JSON.stringify(styles));
  }, [styles]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_CONTENT, JSON.stringify(content));
  }, [content]);

  const updateStyles = (newStyles: Partial<SiteStyles>) => {
    setStyles(prev => {
      const updated = { ...prev, ...newStyles };
      // Validate colors before saving
      Object.keys(updated).forEach(key => {
        if (key.toLowerCase().includes('color') && typeof updated[key as keyof SiteStyles] === 'string') {
          const val = updated[key as keyof SiteStyles] as string;
          if (val.startsWith('#') || val.startsWith('rgb') || val.startsWith('linear-gradient')) {
            // Allow gradients and valid colors
          } else if (!isValidColor(val)) {
            (updated as any)[key] = prev[key as keyof SiteStyles];
          }
        }
      });
      return updated;
    });
  };

  const updateContent = (newContent: Partial<SiteContent>) => {
    setContent(prev => ({ ...prev, ...newContent }));
  };

  const updateService = (id: string, service: Partial<ServiceItem>) => {
    setContent(prev => ({
      ...prev,
      services: prev.services.map(s => s.id === id ? { ...s, ...service } : s),
    }));
  };

  const addService = (service: ServiceItem) => {
    setContent(prev => ({
      ...prev,
      services: [...prev.services, service],
    }));
  };

  const removeService = (id: string) => {
    setContent(prev => ({
      ...prev,
      services: prev.services.filter(s => s.id !== id),
    }));
  };

  const resetToDefaults = () => {
    setStyles(defaultStyles);
    setContent(defaultContent);
    localStorage.removeItem(STORAGE_KEY_STYLES);
    localStorage.removeItem(STORAGE_KEY_CONTENT);
  };

  return (
    <SiteContext.Provider value={{ styles, content, updateStyles, updateContent, updateService, addService, removeService, resetToDefaults }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const context = useContext(SiteContext);
  if (!context) throw new Error('useSite must be used within SiteProvider');
  return context;
}

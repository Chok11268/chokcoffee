import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';

type Theme = 'light' | 'dark';
type Language = 'th' | 'en';

interface SettingsContextType {
    theme: Theme;
    language: Language;
    toggleTheme: () => void;
    setLanguage: (lang: Language) => void;
    t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
    th: {
        myAccount: 'บัญชีของฉัน',
        editProfile: 'แก้ไขโปรไฟล์',
        orderHistory: 'ประวัติการสั่งซื้อ',
        notifications: 'การแจ้งเตือน',
        settings: 'ตั้งค่า',
        theme: 'ธีมสี',
        language: 'ภาษา',
        about: 'เกี่ยวกับแอป',
        logout: 'ออกจากระบบ',
        confirmLogout: 'คุณต้องการออกจากระบบหรือไม่?',
        confirm: 'ยืนยัน',
        cancel: 'ยกเลิก',
        dark: 'โหมดมืด',
        light: 'โหมดสว่าง',
        selectLanguage: 'เลือกภาษา',
        welcome: 'ยินดีต้อนรับ',
        loginParams: 'เข้าสู่ระบบเพื่อใช้งานฟีเจอร์ทั้งหมด',
        login: 'เข้าสู่ระบบ',
        register: 'สมัครสมาชิก',
        admin: 'Admin',
        // Add more as needed
    },
    en: {
        myAccount: 'My Account',
        editProfile: 'Edit Profile',
        orderHistory: 'Order History',
        notifications: 'Notifications',
        settings: 'Settings',
        theme: 'Theme',
        language: 'Language',
        about: 'About',
        logout: 'Logout',
        confirmLogout: 'Are you sure you want to logout?',
        confirm: 'Confirm',
        cancel: 'Cancel',
        dark: 'Dark Mode',
        light: 'Light Mode',
        selectLanguage: 'Select Language',
        welcome: 'Welcome',
        loginParams: 'Login to access all features',
        login: 'Login',
        register: 'Register',
        admin: 'Admin',
    }
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const useSettings = () => {
    const context = useContext(SettingsContext);
    if (!context) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
};

interface SettingsProviderProps {
    children: ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
    const systemScheme = useColorScheme();
    const [theme, setTheme] = useState<Theme>(systemScheme === 'dark' ? 'dark' : 'light');
    const [language, setLanguageState] = useState<Language>('th');

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const storedTheme = await AsyncStorage.getItem('theme');
            const storedLanguage = await AsyncStorage.getItem('language');

            if (storedTheme) setTheme(storedTheme as Theme);
            if (storedLanguage) setLanguageState(storedLanguage as Language);
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    };

    const toggleTheme = async () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        await AsyncStorage.setItem('theme', newTheme);
    };

    const setLanguage = async (lang: Language) => {
        setLanguageState(lang);
        await AsyncStorage.setItem('language', lang);
    };

    const t = (key: string) => {
        return translations[language][key] || key;
    };

    return (
        <SettingsContext.Provider value={{ theme, language, toggleTheme, setLanguage, t }}>
            {children}
        </SettingsContext.Provider>
    );
};

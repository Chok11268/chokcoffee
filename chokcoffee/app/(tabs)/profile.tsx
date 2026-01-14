import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    Alert,
    ScrollView,
    Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';

export default function ProfileScreen() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme, language, setLanguage, t } = useSettings();

    const handleLogout = () => {
        if (Platform.OS === 'web') {
            if (window.confirm(t('confirmLogout'))) {
                logout();
                router.replace('/(auth)/login');
            }
        } else {
            Alert.alert(t('confirm'), t('confirmLogout'), [
                { text: t('cancel'), style: 'cancel' },
                {
                    text: t('logout'),
                    style: 'destructive',
                    onPress: async () => {
                        await logout();
                        router.replace('/(auth)/login');
                    },
                },
            ]);
        }
    };

    const handleLanguagePress = () => {
        if (Platform.OS === 'web') {
            const newLang = language === 'th' ? 'en' : 'th';
            setLanguage(newLang);
        } else {
            Alert.alert(t('selectLanguage'), '', [
                { text: 'ไทย', onPress: () => setLanguage('th') },
                { text: 'English', onPress: () => setLanguage('en') },
                { text: t('cancel'), style: 'cancel' },
            ]);
        }
    };

    if (!user) {
        return (
            <View style={[styles.loginContainer, { backgroundColor: theme === 'dark' ? '#1a1a2e' : '#f5f6fa' }]}>
                <Text style={styles.loginEmoji}>👤</Text>
                <Text style={[styles.loginTitle, { color: theme === 'dark' ? '#fff' : '#000' }]}>{t('welcome')}</Text>
                <Text style={styles.loginSubtitle}>{t('loginParams')}</Text>
                <TouchableOpacity
                    style={styles.loginButton}
                    onPress={() => router.push('/(auth)/login')}
                >
                    <Text style={styles.loginButtonText}>{t('login')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.registerButton}
                    onPress={() => router.push('/(auth)/register')}
                >
                    <Text style={styles.registerButtonText}>{t('register')}</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const containerStyle = { backgroundColor: theme === 'dark' ? '#1a1a2e' : '#f5f6fa' };
    const textStyle = { color: theme === 'dark' ? '#fff' : '#000' };
    const itemStyle = { backgroundColor: theme === 'dark' ? '#252542' : '#fff' };

    return (
        <ScrollView style={[styles.container, containerStyle]} contentContainerStyle={styles.content}>
            <View style={styles.profileHeader}>
                <View style={styles.avatarContainer}>
                    {user.profileImage ? (
                        <Image
                            source={{ uri: `http://localhost:5000${user.profileImage}` }}
                            style={styles.avatar}
                        />
                    ) : (
                        <View style={styles.avatarPlaceholder}>
                            <Text style={styles.avatarText}>
                                {user.username.charAt(0).toUpperCase()}
                            </Text>
                        </View>
                    )}
                </View>
                <Text style={[styles.username, textStyle]}>{user.username}</Text>
                <Text style={styles.email}>{user.email}</Text>
                {user.role === 'admin' && (
                    <View style={styles.adminBadge}>
                        <Text style={styles.adminBadgeText}>👑 {t('admin')}</Text>
                    </View>
                )}
            </View>

            <View style={styles.menuSection}>
                <Text style={styles.sectionTitle}>{t('myAccount')}</Text>

                <TouchableOpacity style={[styles.menuItem, itemStyle]} onPress={() => router.push('/edit-profile')}>
                    <Text style={styles.menuIcon}>📝</Text>
                    <Text style={[styles.menuText, textStyle]}>{t('editProfile')}</Text>
                    <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.menuItem, itemStyle]} onPress={() => router.push('/(tabs)/orders')}>
                    <Text style={styles.menuIcon}>📋</Text>
                    <Text style={[styles.menuText, textStyle]}>{t('orderHistory')}</Text>
                    <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.menuItem, itemStyle]}>
                    <Text style={styles.menuIcon}>🔔</Text>
                    <Text style={[styles.menuText, textStyle]}>{t('notifications')}</Text>
                    <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.menuSection}>
                <Text style={styles.sectionTitle}>{t('settings')}</Text>

                <TouchableOpacity style={[styles.menuItem, itemStyle]} onPress={toggleTheme}>
                    <Text style={styles.menuIcon}>{theme === 'dark' ? '🌙' : '☀️'}</Text>
                    <Text style={[styles.menuText, textStyle]}>{t('theme')} ({theme === 'dark' ? t('dark') : t('light')})</Text>
                    <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.menuItem, itemStyle]} onPress={handleLanguagePress}>
                    <Text style={styles.menuIcon}>🌐</Text>
                    <Text style={[styles.menuText, textStyle]}>{t('language')} ({language === 'th' ? 'ไทย' : 'English'})</Text>
                    <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.menuItem, itemStyle]} onPress={() => router.push('/notifications')}>
                    <Text style={styles.menuIcon}>🔔</Text>
                    <Text style={[styles.menuText, textStyle]}>{t('notifications')}</Text>
                    <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.menuItem, itemStyle]} onPress={() => router.push('/about')}>
                    <Text style={styles.menuIcon}>ℹ️</Text>
                    <Text style={[styles.menuText, textStyle]}>{t('about')}</Text>
                    <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Text style={styles.logoutButtonText}>{t('logout')}</Text>
            </TouchableOpacity>

            <Text style={styles.version}>ChokCoffee v1.0.0</Text>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1a1a2e',
    },
    content: {
        padding: 24,
    },
    loginContainer: {
        flex: 1,
        backgroundColor: '#1a1a2e',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    loginEmoji: {
        fontSize: 80,
        marginBottom: 16,
    },
    loginTitle: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    loginSubtitle: {
        color: '#888',
        fontSize: 14,
        marginBottom: 32,
        textAlign: 'center',
    },
    loginButton: {
        backgroundColor: '#6c5ce7',
        paddingHorizontal: 48,
        paddingVertical: 14,
        borderRadius: 12,
        marginBottom: 12,
        width: '100%',
        maxWidth: 300,
        alignItems: 'center',
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    registerButton: {
        backgroundColor: 'transparent',
        paddingHorizontal: 48,
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#6c5ce7',
        width: '100%',
        maxWidth: 300,
        alignItems: 'center',
    },
    registerButtonText: {
        color: '#6c5ce7',
        fontSize: 16,
        fontWeight: 'bold',
    },
    profileHeader: {
        alignItems: 'center',
        marginBottom: 32,
    },
    avatarContainer: {
        marginBottom: 16,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
    },
    avatarPlaceholder: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#6c5ce7',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 40,
        fontWeight: 'bold',
        color: '#fff',
    },
    username: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    email: {
        color: '#888',
        fontSize: 14,
    },
    adminBadge: {
        backgroundColor: '#f39c12',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
        marginTop: 8,
    },
    adminBadgeText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    menuSection: {
        marginBottom: 24,
    },
    sectionTitle: {
        color: '#888',
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase',
        marginBottom: 12,
        letterSpacing: 1,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#252542',
        padding: 16,
        borderRadius: 12,
        marginBottom: 8,
    },
    menuIcon: {
        fontSize: 20,
        marginRight: 12,
    },
    menuText: {
        flex: 1,
        color: '#fff',
        fontSize: 16,
    },
    menuArrow: {
        color: '#888',
        fontSize: 20,
    },
    logoutButton: {
        backgroundColor: '#e74c3c',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 8,
    },
    logoutButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    version: {
        color: '#555',
        fontSize: 12,
        textAlign: 'center',
        marginTop: 24,
    },
});

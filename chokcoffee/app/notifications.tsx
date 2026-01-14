import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image } from 'react-native';
import { useSettings } from '../context/SettingsContext';
import { useRouter } from 'expo-router';

export default function NotificationsScreen() {
    const { theme, t } = useSettings();
    const router = useRouter();

    const [notifications, setNotifications] = useState([
        {
            id: '1',
            title: 'กาแฟร้อนๆ พร้อมเสิร์ฟ! ☕',
            message: 'ออเดอร์ #1024 ของคุณทำเสร็จแล้ว มารับได้เลยครับ',
            time: '10:30',
            read: false,
        },
        {
            id: '2',
            title: 'โปรโมชั่นเปิดร้านใหม่ 🎉',
            message: 'ลด 50% ทุกเมนู ถึงสิ้นเดือนนี้เท่านั้น ห้ามพลาด!',
            time: 'เมื่อวาน',
            read: true,
        },
        {
            id: '3',
            title: 'ยินดีต้อนรับสู่ ChokCoffee',
            message: 'ขอบคุณที่สมัครสมาชิกกับเรา ขอให้มีความสุขกับการดื่มกาแฟนะครับ',
            time: '2 วันที่แล้ว',
            read: true,
        },
    ]);

    const textColor = theme === 'dark' ? '#fff' : '#000';
    const subTextColor = theme === 'dark' ? '#888' : '#666';
    const cardBg = theme === 'dark' ? '#252542' : '#fff';

    const handleRead = (id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    return (
        <View style={[styles.container, { backgroundColor: theme === 'dark' ? '#1a1a2e' : '#f5f6fa' }]}>
            <FlatList
                data={notifications}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={[styles.card, { backgroundColor: cardBg, opacity: item.read ? 0.7 : 1 }]}
                        onPress={() => handleRead(item.id)}
                        activeOpacity={0.7}
                    >
                        <View style={styles.iconContainer}>
                            <Text style={styles.icon}>{item.read ? '📪' : '📫'}</Text>
                        </View>
                        <View style={styles.contentContainer}>
                            <View style={styles.header}>
                                <Text style={[styles.title, { color: textColor }]}>{item.title}</Text>
                                <Text style={[styles.time, { color: subTextColor }]}>{item.time}</Text>
                            </View>
                            <Text style={[styles.message, { color: subTextColor }]} numberOfLines={2}>
                                {item.message}
                            </Text>
                        </View>
                        {!item.read && <View style={styles.dot} />}
                    </TouchableOpacity>
                )}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyEmoji}>🔕</Text>
                        <Text style={[styles.emptyText, { color: subTextColor }]}>ไม่มีการแจ้งเตือน</Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    listContent: {
        padding: 16,
    },
    card: {
        flexDirection: 'row',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
        alignItems: 'center',
    },
    iconContainer: {
        marginRight: 16,
        width: 40,
        alignItems: 'center',
    },
    icon: {
        fontSize: 24,
    },
    contentContainer: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        flex: 1,
        marginRight: 8,
    },
    time: {
        fontSize: 12,
    },
    message: {
        fontSize: 14,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#6c5ce7',
        marginLeft: 8,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 100,
    },
    emptyEmoji: {
        fontSize: 64,
        marginBottom: 16,
    },
    emptyText: {
        fontSize: 16,
    }
});

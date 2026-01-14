import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    Alert,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { orderAPI } from '@/services/api';

interface Order {
    _id: string;
    items: { name: string; quantity: number; price: number }[];
    totalPrice: number;
    status: string;
    createdAt: string;
    userId?: { username: string };
}

const statusColors: { [key: string]: string } = {
    pending: '#f39c12',
    confirmed: '#3498db',
    preparing: '#9b59b6',
    ready: '#2ecc71',
    completed: '#27ae60',
    cancelled: '#e74c3c',
};

const statusLabels: { [key: string]: string } = {
    pending: 'รอยืนยัน',
    confirmed: 'ยืนยันแล้ว',
    preparing: 'กำลังทำ',
    ready: 'พร้อมรับ',
    completed: 'เสร็จสิ้น',
    cancelled: 'ยกเลิก',
};

export default function OrdersScreen() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const { user } = useAuth();

    const fetchOrders = async () => {
        if (!user) {
            setIsLoading(false);
            return;
        }

        try {
            const response = user.role === 'admin'
                ? await orderAPI.getAllOrders()
                : await orderAPI.getMyOrders();
            setOrders(response.data);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchOrders();
        }, [user])
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchOrders();
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('th-TH', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const handleUpdateStatus = async (id: string, newStatus: string) => {
        try {
            await orderAPI.updateStatus(id, newStatus);
            // Update local state to reflect change instantly
            setOrders(orders.map(o =>
                o._id === id ? { ...o, status: newStatus } : o
            ));
        } catch (error) {
            Alert.alert('Error', 'ไม่สามารถอัพเดทสถานะได้');
        }
    };

    const renderOrder = ({ item }: { item: Order }) => (
        <View style={styles.orderCard}>
            <View style={styles.orderHeader}>
                <View>
                    <Text style={styles.orderId}>#{item._id.slice(-6).toUpperCase()}</Text>
                    <Text style={styles.orderDate}>{formatDate(item.createdAt)}</Text>
                    {user?.role === 'admin' && (
                        <Text style={styles.customerName}>ลูกค้า: {item.userId?.username || 'Unknown'}</Text>
                    )}
                </View>
                <View style={[styles.statusBadge, { backgroundColor: statusColors[item.status] }]}>
                    <Text style={styles.statusText}>{statusLabels[item.status]}</Text>
                </View>
            </View>
            <View style={styles.orderItems}>
                {item.items.slice(0, 3).map((orderItem, index) => (
                    <Text key={index} style={styles.orderItemText}>
                        {orderItem.name} x{orderItem.quantity}
                    </Text>
                ))}
                {item.items.length > 3 && (
                    <Text style={styles.moreItemsText}>+{item.items.length - 3} รายการ</Text>
                )}
            </View>
            <View style={styles.orderFooter}>
                <View>
                    <Text style={styles.totalLabel}>รวม</Text>
                    <Text style={styles.totalPrice}>฿{item.totalPrice}</Text>
                </View>

                {user?.role === 'admin' && item.status !== 'cancelled' && item.status !== 'completed' && (
                    <View style={styles.adminActions}>
                        {item.status === 'pending' && (
                            <>
                                <TouchableOpacity
                                    style={[styles.actionButton, styles.cancelButton]}
                                    onPress={() => handleUpdateStatus(item._id, 'cancelled')}
                                >
                                    <Text style={styles.actionButtonText}>ยกเลิก</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.actionButton, styles.confirmButton]}
                                    onPress={() => handleUpdateStatus(item._id, 'confirmed')}
                                >
                                    <Text style={styles.actionButtonText}>รับออเดอร์</Text>
                                </TouchableOpacity>
                            </>
                        )}
                        {item.status === 'confirmed' && (
                            <TouchableOpacity
                                style={[styles.actionButton, styles.prepareButton]}
                                onPress={() => handleUpdateStatus(item._id, 'preparing')}
                            >
                                <Text style={styles.actionButtonText}>เริ่มทำ</Text>
                            </TouchableOpacity>
                        )}
                        {item.status === 'preparing' && (
                            <TouchableOpacity
                                style={[styles.actionButton, styles.readyButton]}
                                onPress={() => handleUpdateStatus(item._id, 'ready')}
                            >
                                <Text style={styles.actionButtonText}>เสร็จแล้ว</Text>
                            </TouchableOpacity>
                        )}
                        {item.status === 'ready' && (
                            <TouchableOpacity
                                style={[styles.actionButton, styles.completeButton]}
                                onPress={() => handleUpdateStatus(item._id, 'completed')}
                            >
                                <Text style={styles.actionButtonText}>จบงาน</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}
            </View>
        </View>
    );

    if (!user) {
        return (
            <View style={styles.loginContainer}>
                <Text style={styles.loginEmoji}>🔐</Text>
                <Text style={styles.loginText}>กรุณาเข้าสู่ระบบเพื่อดูออเดอร์</Text>
                <TouchableOpacity
                    style={styles.loginButton}
                    onPress={() => router.push('/(auth)/login')}
                >
                    <Text style={styles.loginButtonText}>เข้าสู่ระบบ</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#6c5ce7" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={orders}
                renderItem={renderOrder}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6c5ce7" />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyEmoji}>📋</Text>
                        <Text style={styles.emptyText}>ยังไม่มีออเดอร์</Text>
                        <Text style={styles.emptySubtext}>สั่งกาแฟได้เลย!</Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1a1a2e',
    },
    loadingContainer: {
        flex: 1,
        backgroundColor: '#1a1a2e',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loginContainer: {
        flex: 1,
        backgroundColor: '#1a1a2e',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    loginEmoji: {
        fontSize: 64,
        marginBottom: 16,
    },
    loginText: {
        color: '#888',
        fontSize: 16,
        marginBottom: 24,
    },
    loginButton: {
        backgroundColor: '#6c5ce7',
        paddingHorizontal: 32,
        paddingVertical: 12,
        borderRadius: 12,
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    listContent: {
        padding: 16,
        flexGrow: 1,
    },
    orderCard: {
        backgroundColor: '#252542',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    orderId: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    orderDate: {
        color: '#888',
        fontSize: 12,
        marginTop: 4,
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    statusText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    orderItems: {
        borderTopWidth: 1,
        borderTopColor: '#3d3d5c',
        paddingTop: 12,
        marginBottom: 12,
    },
    orderItemText: {
        color: '#ccc',
        fontSize: 14,
        marginBottom: 4,
    },
    moreItemsText: {
        color: '#888',
        fontSize: 12,
        fontStyle: 'italic',
    },
    orderFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#3d3d5c',
        paddingTop: 12,
    },
    totalLabel: {
        color: '#888',
        fontSize: 14,
    },
    totalPrice: {
        color: '#6c5ce7',
        fontSize: 20,
        fontWeight: 'bold',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 100,
    },
    emptyEmoji: {
        fontSize: 64,
        marginBottom: 16,
    },
    emptyText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    emptySubtext: {
        color: '#888',
        fontSize: 14,
    },
    customerName: {
        color: '#aaa',
        fontSize: 12,
        marginTop: 2,
    },
    adminActions: {
        flexDirection: 'row',
        gap: 8,
    },
    actionButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
    },
    actionButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    confirmButton: { backgroundColor: '#27ae60' },
    cancelButton: { backgroundColor: '#e74c3c' },
    prepareButton: { backgroundColor: '#9b59b6' },
    readyButton: { backgroundColor: '#f1c40f' },
    completeButton: { backgroundColor: '#2ecc71' },
});

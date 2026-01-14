import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    RefreshControl,
    TextInput,
    Alert,
    Platform,
    ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { menuAPI, getBaseUrl } from '@/services/api';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

interface MenuItem {
    _id: string;
    name: string;
    description: string;
    price: number;
    image: string;
    category: string;
    available: boolean;
}

const categories = [
    { key: 'all', label: 'ทั้งหมด' },
    { key: 'recommended', label: '⭐ แนะนำ' },
    { key: 'hot', label: '☕ ร้อน' },
    { key: 'cold', label: '🧊 เย็น' },
    { key: 'frappe', label: '🥤 ปั่น' },
    { key: 'tea', label: '🍵 ชา' },
    { key: 'bakery', label: '🥐 เบเกอรี่' },
];

export default function MenuScreen() {
    const [menus, setMenus] = useState<MenuItem[]>([]);
    const [filteredMenus, setFilteredMenus] = useState<MenuItem[]>([]);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const { addItem } = useCart();
    const { user } = useAuth();

    const isAdmin = user?.role === 'admin';

    useEffect(() => {
        fetchMenus();
    }, [selectedCategory]);

    useEffect(() => {
        filterMenus();
    }, [menus, searchQuery]);

    const fetchMenus = async () => {
        try {
            const params = selectedCategory !== 'all' ? { category: selectedCategory } : {};
            const response = await menuAPI.getAll(params);
            setMenus(response.data);
        } catch (error) {
            console.error('Error fetching menus:', error);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    const filterMenus = () => {
        if (!searchQuery.trim()) {
            setFilteredMenus(menus);
            return;
        }
        const query = searchQuery.toLowerCase();
        const filtered = menus.filter(
            (item) =>
                item.name.toLowerCase().includes(query) ||
                item.description.toLowerCase().includes(query)
        );
        setFilteredMenus(filtered);
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchMenus();
    };

    const handleAddToCart = (item: MenuItem) => {
        addItem({
            menuId: item._id,
            name: item.name,
            price: item.price,
            image: item.image,
        });
    };

    const handleDeleteMenu = (item: MenuItem) => {
        if (Platform.OS === 'web') {
            if (window.confirm(`คุณต้องการลบเมนู "${item.name}" หรือไม่?`)) {
                deleteItem(item._id);
            }
        } else {
            Alert.alert(
                'ยืนยันการลบ',
                `คุณต้องการลบเมนู "${item.name}" หรือไม่?`,
                [
                    { text: 'ยกเลิก', style: 'cancel' },
                    {
                        text: 'ลบ',
                        style: 'destructive',
                        onPress: () => deleteItem(item._id),
                    },
                ]
            );
        }
    };

    const deleteItem = async (id: string) => {
        try {
            await menuAPI.delete(id);
            Alert.alert('สำเร็จ', 'ลบเมนูเรียบร้อยแล้ว');
            fetchMenus();
        } catch (error: any) {
            Alert.alert('ข้อผิดพลาด', error.response?.data?.message || 'ลบไม่สำเร็จ');
        }
    };

    const handleEditMenu = (item: MenuItem) => {
        router.push(`/menu-form?menuId=${item._id}` as any);
    };

    const handleAddMenu = () => {
        router.push('/menu-form' as any);
    };

    const handleToggleAvailability = async (item: MenuItem) => {
        try {
            const formData = new FormData();
            formData.append('available', String(!item.available));

            await menuAPI.update(item._id, formData);

            setMenus(menus.map(m =>
                m._id === item._id ? { ...m, available: !item.available } : m
            ));
        } catch (error) {
            Alert.alert('ข้อผิดพลาด', 'ไม่สามารถอัพเดทสถานะได้');
        }
    };





    const renderMenuItem = ({ item }: { item: MenuItem }) => (
        <View style={styles.menuCard}>
            <View style={styles.menuImageContainer}>
                {item.image ? (
                    <Image
                        source={{ uri: `${getBaseUrl()}${item.image}` }}
                        style={styles.menuImage}
                    />
                ) : (
                    <View style={styles.menuImagePlaceholder}>
                        <Text style={styles.placeholderEmoji}>☕</Text>
                    </View>
                )}
                {!item.available && (
                    <View style={styles.unavailableOverlay}>
                        <Text style={styles.unavailableText}>หมด</Text>
                    </View>
                )}
            </View>
            <View style={styles.menuInfo}>
                <Text style={styles.menuName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.menuDescription} numberOfLines={2}>
                    {item.description || 'เครื่องดื่มอร่อยจากร้าน ChokCoffee'}
                </Text>
                <View style={styles.menuFooter}>
                    <Text style={styles.menuPrice}>฿{item.price}</Text>
                    {isAdmin ? (
                        <View style={styles.adminButtons}>
                            <TouchableOpacity
                                style={[styles.stockButton, item.available ? styles.stockButtonActive : styles.stockButtonInactive]}
                                onPress={() => handleToggleAvailability(item)}
                            >
                                <Text style={styles.stockButtonText}>
                                    {item.available ? 'พร้อมขาย' : 'หมด'}
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.editButton}
                                onPress={() => handleEditMenu(item)}
                            >
                                <Text style={styles.editButtonText}>✏️</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.deleteButton}
                                onPress={() => handleDeleteMenu(item)}
                            >
                                <Text style={styles.deleteButtonText}>🗑️</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity
                            style={[styles.addButton, !item.available && styles.addButtonDisabled]}
                            onPress={() => handleAddToCart(item)}
                            disabled={!item.available}
                        >
                            <Text style={styles.addButtonText}>
                                {item.available ? '+' : '—'}
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </View>
    );

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#6c5ce7" />
            </View>
        );
    }

    const renderHeader = () => (
        <View>
            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="🔍 ค้นหาเมนู..."
                    placeholderTextColor="#888"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity
                        style={styles.clearButton}
                        onPress={() => setSearchQuery('')}
                    >
                        <Text style={styles.clearButtonText}>✕</Text>
                    </TouchableOpacity>
                )}
            </View>

            <ScrollView
                horizontal
                style={styles.categoryList}
                contentContainerStyle={styles.categoryListContent}
                showsHorizontalScrollIndicator={false}
            >
                {categories.map((item) => (
                    <TouchableOpacity
                        key={item.key}
                        style={[
                            styles.categoryButton,
                            selectedCategory === item.key && styles.categoryButtonActive,
                        ]}
                        onPress={() => setSelectedCategory(item.key)}
                    >
                        <Text
                            style={[
                                styles.categoryText,
                                selectedCategory === item.key && styles.categoryTextActive,
                            ]}
                        >
                            {item.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {isAdmin && (
                <TouchableOpacity style={styles.addMenuButton} onPress={handleAddMenu}>
                    <Text style={styles.addMenuButtonText}>➕ เพิ่มเมนูใหม่</Text>
                </TouchableOpacity>
            )}
        </View>
    );

    return (
        <View style={styles.container}>
            <FlatList
                data={filteredMenus}
                renderItem={renderMenuItem}
                keyExtractor={(item) => item._id}
                numColumns={2}
                contentContainerStyle={styles.menuList}
                columnWrapperStyle={styles.menuRow}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6c5ce7" />
                }
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyEmoji}>📭</Text>
                        <Text style={styles.emptyText}>
                            {searchQuery ? 'ไม่พบเมนูที่ค้นหา' : 'ยังไม่มีเมนู'}
                        </Text>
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
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#252542',
        margin: 12,
        marginBottom: 0,
        borderRadius: 12,
        paddingHorizontal: 16,
    },
    searchInput: {
        flex: 1,
        color: '#fff',
        fontSize: 16,
        paddingVertical: 12,
    },
    clearButton: {
        padding: 8,
    },
    clearButtonText: {
        color: '#888',
        fontSize: 16,
    },
    categoryList: {
        height: 60,
        marginBottom: 12,
        backgroundColor: '#1a1a2e',
        flexGrow: 0,
    },
    categoryListContent: {
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    categoryButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#252542',
        marginRight: 8,
    },
    categoryButtonActive: {
        backgroundColor: '#6c5ce7',
    },
    categoryText: {
        color: '#888',
        fontSize: 14,
        fontWeight: '600',
    },
    categoryTextActive: {
        color: '#fff',
    },
    addMenuButton: {
        backgroundColor: '#27ae60',
        margin: 12,
        marginTop: 8,
        marginBottom: 4,
        padding: 12,
        borderRadius: 12,
        alignItems: 'center',
    },
    addMenuButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    menuList: {
        padding: 12,
    },
    menuRow: {
        justifyContent: 'space-between',
    },
    menuCard: {
        width: '48%',
        backgroundColor: '#252542',
        borderRadius: 16,
        marginBottom: 16,
        overflow: 'hidden',
        // removed flexDirection: 'row' -> defaults to column
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    menuImageContainer: {
        width: '100%',
        height: 240, // Maximized height
        backgroundColor: '#3d3d5c',
        position: 'relative',
    },
    menuImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    menuImagePlaceholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#3d3d5c',
    },
    placeholderEmoji: {
        fontSize: 48,
    },
    unavailableOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    unavailableText: {
        color: '#ff6b6b',
        fontSize: 18,
        fontWeight: 'bold',
        borderWidth: 2,
        borderColor: '#ff6b6b',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        transform: [{ rotate: '-15deg' }],
    },
    menuInfo: {
        padding: 12,
    },
    menuName: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
        height: 24, // Fixed height for 1 line
    },
    menuDescription: {
        color: '#888',
        fontSize: 12,
        marginBottom: 8,
        height: 36, // Fixed height for 2 lines
    },
    menuFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 4,
    },
    menuPrice: {
        color: '#6c5ce7',
        fontSize: 16,
        fontWeight: 'bold',
    },
    addButton: {
        backgroundColor: '#6c5ce7',
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    addButtonDisabled: {
        backgroundColor: '#555',
    },
    addButtonText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: -2,
    },
    adminButtons: {
        flexDirection: 'row',
        gap: 12, // Increased gap
        alignItems: 'center',
    },
    stockButton: {
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: 8,
    },
    stockButtonActive: {
        backgroundColor: '#27ae60',
    },
    stockButtonInactive: {
        backgroundColor: '#e74c3c',
    },
    stockButtonText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    editButton: {
        backgroundColor: '#f39c12',
        width: 40, // Increased size
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 2,
    },
    editButtonText: {
        fontSize: 20,
    },
    deleteButton: {
        backgroundColor: '#e74c3c',
        width: 40, // Increased size
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 2,
    },
    deleteButtonText: {
        fontSize: 20,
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
        color: '#888',
        fontSize: 16,
    },
});

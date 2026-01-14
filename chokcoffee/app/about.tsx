import React from 'react';
import { View, Text, StyleSheet, Image, Linking, TouchableOpacity, ScrollView } from 'react-native';
import { useSettings } from '../context/SettingsContext';

export default function AboutScreen() {
    const { theme, t } = useSettings();

    const textColor = theme === 'dark' ? '#fff' : '#000';
    const subTextColor = theme === 'dark' ? '#888' : '#666';
    const cardBg = theme === 'dark' ? '#252542' : '#fff';

    return (
        <ScrollView style={[styles.container, { backgroundColor: theme === 'dark' ? '#1a1a2e' : '#f5f6fa' }]}>
            <View style={styles.header}>
                <View style={styles.logoContainer}>
                    <Text style={styles.logoEmoji}>☕</Text>
                </View>
                <Text style={[styles.appName, { color: textColor }]}>ChokCoffee</Text>
                <Text style={[styles.version, { color: subTextColor }]}>Version 1.0.0 (Build 20240109)</Text>
            </View>

            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: subTextColor }]}>DEVELOPER</Text>
                <TouchableOpacity style={[styles.card, { backgroundColor: cardBg }]}>
                    <Text style={[styles.cardTitle, { color: textColor }]}>ChokCoffee Team</Text>
                    <Text style={[styles.cardSubtitle, { color: subTextColor }]}>Contact: admin@chokcoffee.com</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: subTextColor }]}>LEGAL</Text>
                <TouchableOpacity style={[styles.card, { backgroundColor: cardBg }]}>
                    <Text style={[styles.cardText, { color: textColor }]}>Privacy Policy</Text>
                    <Text style={styles.arrow}>›</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.card, { backgroundColor: cardBg }]}>
                    <Text style={[styles.cardText, { color: textColor }]}>Terms of Service</Text>
                    <Text style={styles.arrow}>›</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.card, { backgroundColor: cardBg }]}>
                    <Text style={[styles.cardText, { color: textColor }]}>Open Source Licenses</Text>
                    <Text style={styles.arrow}>›</Text>
                </TouchableOpacity>
            </View>

            <Text style={[styles.footer, { color: subTextColor }]}>
                © 2024 ChokCoffee. All rights reserved.
            </Text>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 24,
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
        marginTop: 20,
    },
    logoContainer: {
        width: 100,
        height: 100,
        backgroundColor: '#6c5ce7',
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    logoEmoji: {
        fontSize: 50,
    },
    appName: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    version: {
        fontSize: 14,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 8,
        marginLeft: 8,
        opacity: 0.8,
    },
    card: {
        padding: 16,
        borderRadius: 12,
        marginBottom: 8,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    cardSubtitle: {
        fontSize: 14,
        marginTop: 2,
    },
    cardText: {
        fontSize: 16,
    },
    arrow: {
        color: '#888',
        fontSize: 20,
    },
    footer: {
        textAlign: 'center',
        marginTop: 20,
        marginBottom: 40,
        fontSize: 12,
    }
});

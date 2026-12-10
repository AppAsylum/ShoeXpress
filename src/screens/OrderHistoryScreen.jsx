import React, {useState} from 'react';
import {FlatList, RefreshControl, StatusBar, StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import {useStore} from '../store/store';
import ScreenHeader from '../components/ui/ScreenHeader';
import EmptyState from '../components/ui/EmptyState';
import OrderHistoryCard from '../components/OrderHistoryCard';
import {FadeIn, animateLayout, stagger} from '../components/ui/Motion';
import {COLORS, SPACING} from '../Constants/theme';

const OrderHistoryScreen = ({navigation}) => {
  const orders = useStore(s => s.OrderHistoryLists);
  const tabBarHeight = useBottomTabBarHeight();
  const [refreshing, setRefreshing] = useState(false);
  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      animateLayout();
      setRefreshing(false);
    }, 900);
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar barStyle="light-content" />
      <ScreenHeader
        title="Orders"
        subtitle={orders.length ? `${orders.length} ${orders.length === 1 ? 'order' : 'orders'} placed` : undefined}
      />
      {orders.length === 0 ? (
        <EmptyState
          icon="receipt-outline"
          title="No orders yet"
          subtitle="When you check out, your orders and receipts will appear here."
          actionTitle="Browse shoes"
          onAction={() => navigation.navigate('Home')}
        />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(o, i) => o.orderId || String(i)}
          contentContainerStyle={{paddingHorizontal: SPACING.lg, paddingBottom: tabBarHeight + SPACING.xl, gap: SPACING.md}}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={COLORS.accent} colors={[COLORS.accent]} />
          }
          renderItem={({item, index}) => (
            <FadeIn delay={stagger(index, 80)}>
            <OrderHistoryCard
              order={item}
              onItemPress={shoe => navigation.push('Details', {index: shoe.index, id: shoe.id, type: shoe.type})}
            />
            </FadeIn>
          )}
        />
      )}
    </SafeAreaView>
  );
};

export default OrderHistoryScreen;

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: COLORS.bg},
});

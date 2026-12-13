import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InfoCard } from '@/components/account/account-parts';
import { TextField } from '@/components/forms/text-field';
import { ListingHeader } from '@/components/listing/listing-header';
import { useGoBack } from '@/hooks/use-go-back';
import { panelCost } from '@/utils/calculator';
import { formatMoney } from '@/utils/home-format';

const decimal = (value: string) => value.replace(/[^\d.]/g, '');

function Result({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-baseline justify-between">
      <Text className="font-inter text-[13px] text-muted">{label}</Text>
      <Text className="font-inter-bold text-[17px] text-ink">{value}</Text>
    </View>
  );
}

/** Panel price calculator: wattage, price per watt and quantity give the total cost and size. */
export function CalculatorScreen() {
  const goBack = useGoBack();
  const insets = useSafeAreaInsets();
  const [wattage, setWattage] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const result = panelCost(Number(wattage), Number(price), Number(quantity));

  return (
    <View className="flex-1 bg-white">
      <ListingHeader title="Price calculator" onBack={goBack} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: insets.bottom + 24 }}
      >
        <TextField
          label="Panel wattage (W)"
          icon="sun"
          value={wattage}
          onChangeText={(value) => setWattage(decimal(value))}
          keyboardType="decimal-pad"
          placeholder="e.g. 450"
        />
        <TextField
          label="Price per watt ($)"
          icon="doc"
          value={price}
          onChangeText={(value) => setPrice(decimal(value))}
          keyboardType="decimal-pad"
          placeholder="e.g. 0.28"
        />
        <TextField
          label="Number of panels"
          icon="layers"
          value={quantity}
          onChangeText={(value) => setQuantity(value.replace(/\D/g, ''))}
          keyboardType="number-pad"
          placeholder="e.g. 30"
        />
        <InfoCard>
          <Result label="Price per panel" value={result ? formatMoney(result.perPanel) : '—'} />
          <Result
            label="System size"
            value={result ? `${result.kilowatts.toLocaleString('en-US')} kW` : '—'}
          />
          <Result label="Total" value={result ? formatMoney(result.total) : '—'} />
        </InfoCard>
        <Text className="font-inter text-[12px] text-muted">
          An estimate only. Shipping and tax are not included.
        </Text>
      </ScrollView>
    </View>
  );
}

import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { ConfirmRemove, InfoCard } from '@/components/account/account-parts';
import { useToast } from '@/components/feedback/toast';
import { FormBanner } from '@/components/forms/form-banner';
import { SubmitButton } from '@/components/forms/submit-button';
import { toUserMessage } from '@/errors';
import { useRemoveLocation, useSaveLocation } from '@/hooks/use-resellers';
import type { ResellerLocation } from '@/types/reseller';

import { LocationForm } from './location-form';

type Editing = { mode: 'add' } | { mode: 'edit'; location: ResellerLocation } | null;

type Props = { resellerId: string; locations: ResellerLocation[] };

/** The places a fulfillment service ships from: list, add, edit and remove. */
export function LocationsSection({ resellerId, locations }: Props) {
  const toast = useToast();
  const save = useSaveLocation(resellerId);
  const remove = useRemoveLocation(resellerId);
  const [editing, setEditing] = useState<Editing>(null);

  const close = () => {
    save.reset();
    setEditing(null);
  };

  if (editing) {
    const location = editing.mode === 'edit' ? editing.location : undefined;
    return (
      <View className="gap-[12px]">
        <Text accessibilityRole="header" className="font-poppins-semibold text-[16px] text-ink">
          {location ? 'Edit location' : 'Add location'}
        </Text>
        <LocationForm
          key={location?.id ?? 'new'}
          initial={location}
          isSaving={save.isPending}
          error={save.error ? toUserMessage(save.error) : null}
          submitLabel={location ? 'Save location' : 'Add location'}
          onCancel={close}
          onSubmit={(input) =>
            save.mutate(
              { id: location?.id, input },
              {
                onSuccess: () => {
                  toast.show(location ? 'Location updated' : 'Location added', 'info');
                  close();
                },
              },
            )
          }
        />
      </View>
    );
  }

  return (
    <View className="gap-[12px]">
      <Text accessibilityRole="header" className="font-poppins-semibold text-[16px] text-ink">
        Locations
      </Text>
      {remove.error ? <FormBanner tone="error" message={toUserMessage(remove.error)} /> : null}
      {locations.length ? (
        locations.map((location) => (
          <InfoCard key={location.id}>
            <Text className="font-poppins-medium text-[14.5px] text-ink">{location.name}</Text>
            <Text className="font-inter text-[13px] text-ink-soft">
              {[location.address, location.city, `${location.state} ${location.zip}`.trim()]
                .filter(Boolean)
                .join(', ')}
            </Text>
            <View className="flex-row items-center gap-[20px]">
              <Pressable
                onPress={() => setEditing({ mode: 'edit', location })}
                hitSlop={8}
                accessibilityRole="button"
                className="pt-[4px]"
              >
                <Text className="font-poppins-medium text-[12.5px] text-primary">Edit</Text>
              </Pressable>
              <ConfirmRemove
                isBusy={remove.isPending}
                onConfirm={() =>
                  remove.mutate(location.id, {
                    onSuccess: () => toast.show('Location removed', 'info'),
                  })
                }
              />
            </View>
          </InfoCard>
        ))
      ) : (
        <Text className="font-inter text-[13.5px] leading-[20px] text-muted">
          No locations yet. Add the places this service ships from.
        </Text>
      )}
      <SubmitButton
        label="Add location"
        variant="outline"
        onPress={() => setEditing({ mode: 'add' })}
      />
    </View>
  );
}

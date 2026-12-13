import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { SubmitButton } from '@/components/forms/submit-button';
import { Icon } from '@/components/icons/icon';
import { Bone, SkeletonPulse } from '@/components/motion/bone';
import { useAuth } from '@/hooks/use-auth';
import { useMyReview, useProductReviews, useSubmitReview } from '@/hooks/use-reviews';
import { MAX_COMMENT_LENGTH, type Review } from '@/services/reviews/review-service';
import { colors } from '@/theme/tokens';
import { formatDate } from '@/utils/dates';

const VISIBLE_REVIEWS = 5;

function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <View className="flex-row gap-[2px]" accessibilityLabel={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Icon
          key={star}
          name="star"
          size={size}
          color={star <= Math.round(value) ? colors.primary : colors.border}
        />
      ))}
    </View>
  );
}

export function ReviewForm({ uuid, existing }: { uuid: string; existing: Review | null }) {
  const submit = useSubmitReview(uuid);
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [comment, setComment] = useState(existing?.comment ?? '');

  return (
    <View className="gap-[12px] rounded-[14px] bg-surface p-md">
      <Text className="font-poppins-semibold text-[14px] text-ink">
        {existing ? 'Edit your review' : 'Write a review'}
      </Text>
      <View className="flex-row gap-[8px]">
        {[1, 2, 3, 4, 5].map((star) => (
          <Pressable
            key={star}
            onPress={() => setRating(star)}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={`${star} star${star === 1 ? '' : 's'}`}
            accessibilityState={{ selected: star <= rating }}
          >
            <Icon name="star" size={30} color={star <= rating ? colors.primary : colors.border} />
          </Pressable>
        ))}
      </View>
      <TextInput
        value={comment}
        onChangeText={setComment}
        placeholder="Share your experience with this product"
        placeholderTextColor={colors.faint}
        multiline
        maxLength={MAX_COMMENT_LENGTH}
        accessibilityLabel="Your review"
        className="min-h-[90px] rounded-[12px] border border-[#D9DDE3] bg-white px-[12px] py-[10px] font-inter text-[14px] text-ink"
        textAlignVertical="top"
      />
      <SubmitButton
        label={existing ? 'Update review' : 'Submit review'}
        isLoading={submit.isPending}
        onPress={() => submit.mutate({ input: { rating, comment }, existingId: existing?.id })}
      />
    </View>
  );
}

/** Ratings and reviews for a product, with a form for signed-in buyers to add or edit their own. */
export function ReviewsSection({ uuid }: { uuid: string }) {
  const router = useRouter();
  const { state } = useAuth();
  const reviews = useProductReviews(uuid);
  const mine = useMyReview(uuid);
  const [writing, setWriting] = useState(false);
  const signedIn = state.status === 'authenticated';
  const list = reviews.data ?? [];
  const average = list.length
    ? list.reduce((sum, review) => sum + review.rating, 0) / list.length
    : 0;

  return (
    <View className="gap-[12px]">
      <View className="flex-row items-center justify-between">
        <Text accessibilityRole="header" className="font-poppins-semibold text-[16px] text-ink">
          Reviews
        </Text>
        {list.length ? (
          <View className="flex-row items-center gap-[6px]">
            <Stars value={average} />
            <Text className="font-inter-medium text-[12.5px] text-muted">
              {average.toFixed(1)} ({list.length})
            </Text>
          </View>
        ) : null}
      </View>
      {reviews.isLoading ? (
        <SkeletonPulse>
          <Bone className="h-[56px] w-full rounded-[12px]" />
        </SkeletonPulse>
      ) : null}
      {!reviews.isLoading && !list.length ? (
        <Text className="font-inter text-[13px] text-muted">No reviews yet.</Text>
      ) : null}
      {list.slice(0, VISIBLE_REVIEWS).map((review) => (
        <View key={review.id} className="gap-[4px] border-b border-[#EEF0F3] pb-[10px]">
          <View className="flex-row items-center justify-between">
            <Text className="font-poppins-medium text-[13px] text-ink">{review.author}</Text>
            <Text className="font-inter text-[11.5px] text-muted">{formatDate(review.date)}</Text>
          </View>
          <Stars value={review.rating} size={12} />
          {review.comment ? (
            <Text className="font-inter text-[13px] leading-[19px] text-ink-soft">
              {review.comment}
            </Text>
          ) : null}
        </View>
      ))}
      {writing && signedIn ? (
        <ReviewForm key={mine.data?.id ?? 'new'} uuid={uuid} existing={mine.data ?? null} />
      ) : (
        <Pressable
          onPress={() =>
            signedIn
              ? setWriting(true)
              : router.push({ pathname: '/login', params: { redirect: `/products/${uuid}` } })
          }
          hitSlop={8}
          accessibilityRole="button"
          className="self-start"
        >
          <Text className="font-poppins-semibold text-[13.5px] text-primary">
            {!signedIn
              ? 'Sign in to write a review'
              : mine.data
                ? 'Edit your review'
                : 'Write a review'}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

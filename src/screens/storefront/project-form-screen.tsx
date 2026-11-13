import { useLocalSearchParams } from 'expo-router';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useToast } from '@/components/feedback/toast';
import { EmptyState } from '@/components/listing/empty-state';
import { Bone, SkeletonPulse } from '@/components/motion/bone';
import { ProjectForm } from '@/components/storefront/project-form';
import { toUserMessage } from '@/errors';
import { useGoBack } from '@/hooks/use-go-back';
import { useProject, useSaveProject } from '@/hooks/use-storefront';
import { AccountPage } from '@/screens/account/account-page';

/** Seller: add a project to the storefront, or change one they already added. */
export function ProjectFormScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const goBack = useGoBack();
  const params = useLocalSearchParams<{ projectId?: string }>();
  const projectId =
    typeof params.projectId === 'string' && params.projectId !== 'new'
      ? params.projectId
      : undefined;
  const { project, isLoading, error, refresh } = useProject(projectId);
  const save = useSaveProject(projectId);

  return (
    <AccountPage title={projectId ? 'Edit project' : 'Add project'} role="seller">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 24 }}
      >
        {projectId && isLoading ? (
          <SkeletonPulse>
            <Bone className="h-[320px] w-full rounded-[16px]" />
          </SkeletonPulse>
        ) : null}
        {projectId && error && !project ? (
          <EmptyState
            icon="building"
            title="Could not load this project"
            message={error}
            actionLabel="Try again"
            onAction={refresh}
          />
        ) : null}
        {!projectId || project ? (
          <ProjectForm
            key={project?.id ?? 'new'}
            initial={project ?? undefined}
            isSaving={save.isPending}
            error={save.error ? toUserMessage(save.error) : null}
            submitLabel={projectId ? 'Save project' : 'Add project'}
            onSubmit={(input) =>
              save.mutate(input, {
                onSuccess: () => {
                  toast.show(projectId ? 'Project updated' : 'Project added', 'info');
                  goBack();
                },
              })
            }
          />
        ) : null}
      </ScrollView>
    </AccountPage>
  );
}

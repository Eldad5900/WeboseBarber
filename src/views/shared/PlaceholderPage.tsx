import { PageContainer } from '../../components/common/PageContainer';
import { SectionCard } from '../../components/common/SectionCard';

type PlaceholderPageProps = {
  title: string;
  description: string;
};

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <PageContainer title={title}>
      <SectionCard>
        <p>{description}</p>
      </SectionCard>
    </PageContainer>
  );
}

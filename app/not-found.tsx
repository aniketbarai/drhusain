import { NeuButton } from '@/components/ui';
import { Brand } from '@/components/brand';
export default function NotFound() {
  return (
    <main className="shell not-found">
      <Brand />
      <p className="eyebrow">Page not found</p>
      <h1>This page isn’t here.</h1>
      <p>You can find our doctors, services and booking form on the clinic homepage.</p>
      <NeuButton href="/" variant="primary">
        Return to the clinic
      </NeuButton>
    </main>
  );
}

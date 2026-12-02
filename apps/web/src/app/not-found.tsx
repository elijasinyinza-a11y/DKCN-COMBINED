import { Container } from "@dkcn/ui";
import { Button } from "@/components/Button";
import { SiteChrome } from "@/components/layout/SiteChrome";

export default function NotFound() {
  return (
    <SiteChrome>
    <Container className="flex flex-col items-start gap-5 py-24">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep">Page not found</p>
      <h1 className="font-display text-5xl font-semibold">This door is still locked.</h1>
      <p className="max-w-xl text-muted">The page you were looking for doesn&apos;t exist or has moved.</p>
      <Button href="/" variant="dark">
        Back to home
      </Button>
    </Container>
    </SiteChrome>
  );
}

/**
 * The site footer: a yellow strip with dark text that tells every visitor
 * this is a demo store, so nobody enters a real card.
 */
export function Footer() {
  return (
    <footer className="mt-auto bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground">
      <p>Demo store: payments are in test mode</p>
    </footer>
  );
}

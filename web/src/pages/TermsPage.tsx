import { TextPage, TextSection } from '../components/TextPage';

export function TermsPage() {
  return (
    <TextPage title="Terms of service" updated="29 December 2026">
      <TextSection title="What this is">
        <p>
          Document Vault is a free personal portfolio project for storing documents and sharing them through
          links that expire. By using it, you agree to these terms.
        </p>
      </TextSection>

      <TextSection title="Keep your own copy">
        <p>
          Do not make this the only place where you keep a document. The app runs on free hosting. It can be
          slow or unavailable, and files could be lost.
        </p>
      </TextSection>

      <TextSection title="Your documents stay yours">
        <p>
          You keep all rights to what you upload. You allow the app to store your files and to send them to
          people who use your links, and nothing more.
        </p>
      </TextSection>

      <TextSection title="What you may not do">
        <ul>
          <li>Upload or share anything illegal, or anything you have no right to share</li>
          <li>Share harmful files, or use links to deceive people</li>
          <li>Try to open other people’s documents, guess link passwords or overload the app</li>
        </ul>
      </TextSection>

      <TextSection title="Your links are your responsibility">
        <p>
          Anyone who has a link without a password can use it until it ends. A link cannot take back a file
          that somebody has already downloaded. We do not scan files for viruses, so open only files from
          people you trust.
        </p>
      </TextSection>

      <TextSection title="Ending">
        <p>
          You can delete your account in Settings at any time. We may remove content or accounts that break
          these terms, and we may change or close the app.
        </p>
      </TextSection>

      <TextSection title="No guarantee">
        <p>
          The app is provided as it is, without any guarantee. As far as the law allows, we are not liable
          for losses that come from using it.
        </p>
      </TextSection>

      <TextSection title="Changes">
        <p>If these terms change, the date at the top changes too.</p>
      </TextSection>
    </TextPage>
  );
}

import { TextPage, TextSection } from '../components/TextPage';

export function PrivacyPage() {
  return (
    <TextPage title="Privacy policy" updated="29 December 2026">
      <TextSection title="In short">
        <p>
          Document Vault is a personal portfolio project. It keeps only what it needs to work. There are no
          ads and no tracking, and your data is not sold.
        </p>
      </TextSection>

      <TextSection title="What we store">
        <ul>
          <li>
            <strong>Your Google profile:</strong> your name, email address, profile picture address and
            Google account number. We never see your Google password.
          </li>
          <li>
            <strong>Your documents:</strong> the files you upload, with their name, category, type and size.
          </li>
          <li>
            <strong>Your share links:</strong> their end date, download limit and downloads used. Link
            addresses and link passwords are stored only as hashes, so we cannot read them back.
          </li>
          <li>
            <strong>Link history:</strong> when a link was opened, when the file was downloaded or a wrong
            password was typed, and the kind of device, such as “Chrome on Android”.
          </li>
        </ul>
        <p>The app does not save IP addresses. The company that hosts it may keep them in its own logs.</p>
      </TextSection>

      <TextSection title="If somebody sent you a link">
        <p>
          You need no account. The sender can see when the link was used and on what kind of device, but not
          who you are. You can see the sender’s name.
        </p>
      </TextSection>

      <TextSection title="What we use it for">
        <p>
          We use your Google profile only to sign you in and to show your name, for example to people who
          open your links. We use your documents only to show them to you and to people who have a working
          link.
        </p>
      </TextSection>

      <TextSection title="Who can read your files">
        <p>
          Other users cannot open your files unless you share a link. The files are not end-to-end
          encrypted. This means that our server, and the person who runs it, are technically able to read
          them. Please do not upload anything for which that is not acceptable.
        </p>
      </TextSection>

      <TextSection title="Companies that help run the app">
        <ul>
          <li>Google, for signing in</li>
          <li>Render, which runs the app</li>
          <li>Neon, which keeps the database, in Singapore</li>
          <li>Backblaze, which keeps the uploaded files, in the European Union</li>
        </ul>
      </TextSection>

      <TextSection title="Cookies">
        <p>
          We use one cookie that keeps you signed in for up to 30 days, and a short one while you sign in
          with Google. Your browser also remembers your theme and whether you like your vault as a gallery
          or a list. Nothing is used for tracking.
        </p>
      </TextSection>

      <TextSection title="How long we keep it, and how to delete it">
        <ul>
          <li>Deleting a document removes its file, its links and their history.</li>
          <li>
            “Delete my account” in Settings removes your files, links, history and profile. The database
            company may keep a recovery copy of database records for a short time.
          </li>
          <li>
            A demo stops working after 2 hours. Its data is removed when the next visitor starts a demo.
          </li>
          <li>We cannot remove copies that other people have already downloaded.</li>
        </ul>
        <p>
          You can also remove the app’s access in your Google account, under third-party connections. That
          does not delete your documents here.
        </p>
      </TextSection>

      <TextSection title="Questions and changes">
        <p>
          To ask a question, use the developer’s email address: select the app’s name on Google’s sign-in
          screen to see it. If this policy changes, the date at the top changes too.
        </p>
      </TextSection>
    </TextPage>
  );
}

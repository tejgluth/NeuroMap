import LegalSection from '../../components/ui/LegalSection'
import Page from '../../components/ui/Page'
import PageHeader from '../../components/ui/PageHeader'

export default function TermsPage() {
  return (
    <Page>
      <PageHeader title="Terms of Service">
        <p>Last updated: April 2025</p>
      </PageHeader>

      <div className="mt-12 max-w-2xl space-y-10">
        <LegalSection title="1. About NeuroMaps">
          <p>
            NeuroMaps is a community platform that helps families find sensory-friendly places. It is a student Social Innovation project from The Bishop's School and is provided free of charge.
          </p>
        </LegalSection>

        <LegalSection title="2. Acceptance of terms">
          <p>
            By accessing or using NeuroMaps, you agree to be bound by these Terms of Service. If you do not agree, please do not use the platform.
          </p>
        </LegalSection>

        <LegalSection title="3. User accounts">
          <p>
            You must provide accurate information when creating an account. You are responsible for keeping your password secure and for all activity under your account. Notify us immediately if you suspect unauthorized access.
          </p>
          <p>
            You must be at least 13 years old to create an account. If you are under 18, a parent or guardian must review and agree to these terms on your behalf.
          </p>
        </LegalSection>

        <LegalSection title="4. User content">
          <p>
            You retain ownership of reviews and content you submit. By posting, you grant NeuroMaps a non-exclusive, royalty-free license to display and distribute that content on the platform.
          </p>
          <p>
            You agree not to post content that is false, defamatory, harassing, hateful, or otherwise harmful. We reserve the right to remove content that violates these terms.
          </p>
        </LegalSection>

        <LegalSection title="5. Not medical advice">
          <p>
            Reviews and ratings on NeuroMaps reflect individual family experiences and are not medical or therapeutic advice. Sensory environments vary by time of day, staffing, and other factors. Always use your own judgment when visiting a place.
          </p>
        </LegalSection>

        <LegalSection title="6. Accuracy of information">
          <p>
            Place information and reviews are user-generated and may be out of date. NeuroMaps makes no guarantees about the accuracy, completeness, or timeliness of any content.
          </p>
        </LegalSection>

        <LegalSection title="7. Prohibited conduct">
          <p>You agree not to:</p>
          <ul className="list-disc pl-5 space-y-1 marker:text-ink-400">
            <li>Post false, misleading, or fraudulent reviews</li>
            <li>Harass, threaten, or harm other users</li>
            <li>Attempt to gain unauthorized access to any part of the platform</li>
            <li>Scrape or collect data from the platform without permission</li>
            <li>Use the platform for commercial solicitation without consent</li>
          </ul>
        </LegalSection>

        <LegalSection title="8. Account termination">
          <p>
            We may suspend or terminate accounts that violate these terms. You may delete your account at any time from your account settings.
          </p>
        </LegalSection>

        <LegalSection title="9. Limitation of liability">
          <p>
            NeuroMaps is provided "as is" without warranties of any kind. To the fullest extent permitted by law, NeuroMaps and its operators shall not be liable for any indirect, incidental, or consequential damages arising from your use of the platform.
          </p>
        </LegalSection>

        <LegalSection title="10. Changes to these terms">
          <p>
            We may update these terms from time to time. Continued use of the platform after changes constitutes acceptance of the updated terms. We will note the date of the most recent update at the top of this page.
          </p>
        </LegalSection>

        <LegalSection title="11. Contact">
          <p>
            For questions about these terms, contact us through the About page.
          </p>
        </LegalSection>
      </div>
    </Page>
  )
}

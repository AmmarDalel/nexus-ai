/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Trans } from 'react-i18next';
import { LEGAL_LINKS } from '@shared/constants/legal';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

const linkClass =
  'rounded-sm text-foreground underline decoration-foreground/30 underline-offset-2 outline-none hover:decoration-foreground focus-visible:ring-3 focus-visible:ring-ring/50';

/** "By creating a workspace, you agree to the Terms… and the Privacy Policy…". */
export function LegalNotice({ i18nKey }: { i18nKey: string }) {
  return (
    <p className="text-center text-xs leading-normal text-pretty text-muted-foreground">
      <Trans
        i18nKey={i18nKey}
        components={{
          terms: (
            <a
              href={LEGAL_LINKS.terms}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            />
          ),
          privacy: (
            <a
              href={LEGAL_LINKS.privacy}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            />
          )
        }}
      />
    </p>
  );
}

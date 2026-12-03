import { LEGAL_LINKS } from "../legalLinks";

export function LeadConsentText({ includePrivacy = false }: { includePrivacy?: boolean }) {
  return (
    <>
      Я даю <a className="site-consent__link" href={LEGAL_LINKS.consent} rel="noopener noreferrer" target="_blank">согласие на обработку персональных данных</a>
      {includePrivacy && (
        <> для ответа на заявку в соответствии с{" "}
          <a className="site-consent__link" href={LEGAL_LINKS.privacy} rel="noopener noreferrer" target="_blank">политикой конфиденциальности</a>.
        </>
      )}
    </>
  );
}

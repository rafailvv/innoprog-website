export function AdvertisingConsent({ className, checked, disabled, formalWording = false }: {
  className: string;
  checked?: boolean;
  disabled?: boolean;
  formalWording?: boolean;
}) {
  return (
    <label className={className}>
      <input className="site-application-checkbox" name="advertising_consent" type="checkbox" defaultChecked={checked ?? false} disabled={disabled} />
      <span>
        {formalWording ? "Я даю согласие на получение " : "Я согласен(на) получать "}
        <a className="site-consent__link" href="/advertising-consent" target="_blank" rel="noopener noreferrer">
          {formalWording ? "рекламных и информационных сообщений" : "рекламные и информационные сообщения"}
        </a>
      </span>
    </label>
  );
}

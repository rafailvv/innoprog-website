export function AdvertisingConsent({ className, checked, disabled }: {
  className: string;
  checked?: boolean;
  disabled?: boolean;
}) {
  return (
    <label className={className}>
      <input className="site-application-checkbox" name="advertising_consent" type="checkbox" defaultChecked={checked ?? false} disabled={disabled} />
      <span>
        Я согласен(на) получать <a className="site-consent__link" href="/advertising-consent" target="_blank" rel="noopener noreferrer">рекламные и информационные сообщения</a>
      </span>
    </label>
  );
}

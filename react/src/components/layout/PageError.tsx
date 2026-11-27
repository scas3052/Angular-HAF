import { useRevalidator } from 'react-router';
import { site } from '../../content/site';
import { useLang } from '../../lib/lang';

export function PageError() {
  const lang = useLang();
  const revalidator = useRevalidator();
  const copy = site[lang].shell;

  return (
    <div className="page-error" role="alert">
      <i className="fas fa-cloud-bolt" aria-hidden="true" />
      <p>{copy.loadError}</p>
      <button
        type="button"
        className="btn btn-gold"
        disabled={revalidator.state === 'loading'}
        onClick={() => void revalidator.revalidate()}
      >
        <i className="fas fa-rotate-right" aria-hidden="true" />
        <span>{copy.retry}</span>
      </button>
    </div>
  );
}

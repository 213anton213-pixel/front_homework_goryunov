import { useState } from 'react';
import { useHref, useLocation } from 'react-router';

export default function ShareLink({ label }: { label: string }) {
  const location = useLocation();
  const href = useHref(location);
  const url = new URL(href, window.location.href).href;
  const [feedback, setFeedback] = useState<{ url: string; copied: boolean }>();

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setFeedback({ url, copied: true });
    } catch {
      setFeedback({ url, copied: false });
    }
  }

  const current = feedback?.url === url ? feedback : undefined;

  return (
    <div className="share-link">
      <button className="secondary" type="button" onClick={copyLink}>
        {label}
      </button>
      {current?.copied && <p role="status">Ссылка скопирована.</p>}
      {current?.copied === false && (
        <label>
          Ссылка на эту страницу
          <input value={url} readOnly />
        </label>
      )}
    </div>
  );
}

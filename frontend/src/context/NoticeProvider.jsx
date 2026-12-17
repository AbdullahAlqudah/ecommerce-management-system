import { useState } from 'react';
import { NoticeContext } from './notice.js';

export default function NoticeProvider({ children }) {
  const [notice, setNotice] = useState(null);
  return <NoticeContext.Provider value={setNotice}>
    {notice && <div className="notice alert alert-success shadow" role="status">
      {notice}<button type="button" className="btn-close ms-3" onClick={() => setNotice(null)} aria-label="Dismiss" />
    </div>}
    {children}
  </NoticeContext.Provider>;
}

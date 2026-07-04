const ROWS: { label: string; hint: string; aa: string; aaa: string }[] = [
  { label: 'Normal text', hint: 'under 18pt / 24px', aa: '4.5:1', aaa: '7:1' },
  { label: 'Large text', hint: '18pt+/24px+ or 14pt+ bold', aa: '3:1', aaa: '4.5:1' },
  { label: 'UI components & icons', hint: 'borders, controls', aa: '3:1', aaa: '—' },
];

export function WcagReferenceCard() {
  return (
    <div className="ccc-card ccc-wcag-ref">
      <div className="ccc-card__head">
        <div className="ccc-wcag-ref__head-title">WCAG contrast requirements</div>
        <span className="ccc-wcag-ref__badge">WCAG 2.1</span>
      </div>

      <table className="ccc-wcag-ref__table">
        <thead>
          <tr>
            <th scope="col">Content type</th>
            <th scope="col">AA</th>
            <th scope="col">AAA</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map(row => (
            <tr key={row.label}>
              <th scope="row">
                {row.label}
                <span className="ccc-wcag-ref__hint">{row.hint}</span>
              </th>
              <td>
                <span className="ccc-wcag-ref__value ccc-wcag-ref__value--aa">{row.aa}</span>
              </td>
              <td>
                <span className="ccc-wcag-ref__value ccc-wcag-ref__value--aaa">{row.aaa}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="ccc-wcag-ref__foot">
        Based on WCAG 2.1 Success Criteria 1.4.3 (Contrast) and 1.4.11 (Non-text Contrast).
      </p>
    </div>
  );
}

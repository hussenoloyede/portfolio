// A file input that also shows what is stored now and offers to remove it.
// The server reads three things: the file input (`name`), the "remove"
// checkbox (`${name}Remove`), and nothing else. See _lib/files.ts.

type Props = {
  label: string;
  name: string;
  current: string | null;
  accept: string; // file types the browser's picker offers
  hint: string;
  error?: string;
  isImage?: boolean; // show a small preview of the current file
};

export function FileField({ label, name, current, accept, hint, error, isImage = false }: Props) {
  return (
    <div className="a-field">
      <label className="a-field">
        <span className="a-label">{label}</span>
        <input type="file" name={name} accept={accept} className="a-input" />
      </label>
      <span className="a-hint">{hint}</span>

      {current && (
        <div className="a-current">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {isImage && <img src={current} alt="" />}
          <a href={current} target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>
            Open the current file
          </a>
          <label className="a-check">
            <input type="checkbox" name={`${name}Remove`} /> Remove it
          </label>
        </div>
      )}

      {error && (
        <span className="a-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

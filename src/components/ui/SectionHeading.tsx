// The tag and heading that open every section:
//
//   03 — SELECTED WORK
//   Projects.
//
// The whole heading is in one font, bold Inter Tight. A heading can end
// with one highlighted word: white text on a block of ink ("mark").
// A server component: it has no state and no browser code, so it is sent
// as plain HTML.

type Props = {
  index: string; // "03"
  label: string; // "Selected work"
  title: string; // "Projects."
  mark?: string; // optional word shown after the title on a block of ink
};

export function SectionHeading({ index, label, title, mark }: Props) {
  return (
    <header className="mb-12 md:mb-16">
      <p className="tag rv mb-5">
        <span>{index}</span>
        <span className="tag-rule" aria-hidden="true" />
        <span>{label}</span>
      </p>
      <h2 className="display rv-mask">
        <span>
          {title}
          {mark && (
            <>
              {" "}
              <mark className="mark">{mark}</mark>
            </>
          )}
        </span>
      </h2>
    </header>
  );
}
